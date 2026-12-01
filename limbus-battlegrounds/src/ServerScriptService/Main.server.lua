local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")

local SinnerData = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("SinnerData"))
local Remotes = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Remotes"))

local M1 = {
	Damage = 7,
	DotMin = 0.35,
	Cooldown = 0.35,
	ComboSize = 4,
	ComboWindow = 1.2,
	FinisherMultiplier = 2.5,
	Knockback = 45,
}

local DASH = { Cooldown = 3, Power = 65 }
local BLOCK = { Reduction = 0.7, WalkSpeed = 8, DotMin = 0.2 }
local BASE_WALKSPEED = 20

local state = {}

local function getState(player)
	local st = state[player]
	if not st then
		st = {
			sinner = "Yi Sang",
			blocking = false,
			combo = 0,
			comboExpire = 0,
			boost = 1,
			boostUntil = 0,
			cooldowns = {},
		}
		state[player] = st
	end
	return st
end

local function sendState(player)
	local st = getState(player)
	Remotes.State:FireClient(player, {
		Sinner = st.sinner,
		Cooldowns = st.cooldowns,
		Blocking = st.blocking,
		BoostUntil = st.boostUntil,
	})
end

local function notify(player, text, duration)
	Remotes.Notify:FireClient(player, text, duration or 3)
end

local function effect(cframe, color, size, lifetime)
	local part = Instance.new("Part")
	part.Anchored = true
	part.CanCollide = false
	part.CanQuery = false
	part.Material = Enum.Material.Neon
	part.Color = color
	part.Size = size
	part.CFrame = cframe
	part.Transparency = 0.2
	part.Parent = workspace

	local tween = TweenService:Create(
		part,
		TweenInfo.new(lifetime or 0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
		{ Transparency = 1, Size = size * 1.6 }
	)
	tween:Play()
	Debris:AddItem(part, (lifetime or 0.25) + 0.05)
end

local function swingArc(root, color, reach)
	local look = root.CFrame.LookVector
	local position = root.Position + look * (reach * 0.55) + Vector3.new(0, 0.5, 0)
	local rotation = CFrame.Angles(math.rad(math.random(-40, 40)), 0, math.rad(math.random(-70, 70)))
	effect(CFrame.new(position) * rotation, color, Vector3.new(reach, 0.4, reach * 0.7), 0.15)
end

local function getCandidates()
	local list = {}
	for _, player in ipairs(Players:GetPlayers()) do
		if player.Character then
			table.insert(list, player.Character)
		end
	end
	local dummies = workspace:FindFirstChild("Dummies")
	if dummies then
		for _, model in ipairs(dummies:GetChildren()) do
			if model:IsA("Model") then
				table.insert(list, model)
			end
		end
	end
	return list
end

local function getRoot(model)
	return model and model:FindFirstChild("HumanoidRootPart")
end

local function coneTargets(attackerRoot, range, dotMin)
	local origin = attackerRoot.Position
	local look = attackerRoot.CFrame.LookVector
	local targets = {}

	for _, model in ipairs(getCandidates()) do
		local root = getRoot(model)
		local humanoid = model:FindFirstChildOfClass("Humanoid")
		if root and humanoid and humanoid.Health > 0 and root.Position ~= origin then
			local offset = root.Position - origin
			local flat = Vector3.new(offset.X, 0, offset.Z)
			if flat.Magnitude <= range and flat.Magnitude > 0.1 then
				if look:Dot(flat.Unit) >= dotMin then
					table.insert(targets, model)
				end
			end
		end
	end

	return targets
end

local function sphereTargets(center, radius)
	local targets = {}
	for _, model in ipairs(getCandidates()) do
		local root = getRoot(model)
		local humanoid = model:FindFirstChildOfClass("Humanoid")
		if root and humanoid and humanoid.Health > 0 then
			local flat = (root.Position - center) * Vector3.new(1, 0, 1)
			if flat.Magnitude <= radius then
				table.insert(targets, model)
			end
		end
	end
	return targets
end

local function isBlocking(targetModel, attackerRoot)
	local victim = Players:GetPlayerFromCharacter(targetModel)
	local st = victim and state[victim]
	if not (st and st.blocking) then
		return false
	end
	local victimRoot = getRoot(targetModel)
	if not victimRoot then
		return false
	end
	local toAttacker = (attackerRoot.Position - victimRoot.Position) * Vector3.new(1, 0, 1)
	if toAttacker.Magnitude < 0.1 then
		return false
	end
	local look = victimRoot.CFrame.LookVector
	return look:Dot(toAttacker.Unit) >= BLOCK.DotMin
end

local function applyHit(attacker, targetModel, damage, knockDir, knockPower)
	local humanoid = targetModel:FindFirstChildOfClass("Humanoid")
	local root = getRoot(targetModel)
	if not humanoid or humanoid.Health <= 0 or not root then
		return false
	end
	if targetModel == attacker.Character then
		return false
	end

	local attackerRoot = getRoot(attacker.Character)
	local finalDamage = damage * (getState(attacker).boost or 1)

	if isBlocking(targetModel, attackerRoot) then
		finalDamage *= (1 - BLOCK.Reduction)
		knockPower *= 0.3
		effect(CFrame.new(root.Position), Color3.fromRGB(180, 180, 255), Vector3.new(2, 2, 2), 0.2)
	end

	humanoid:SetAttribute("LastAttacker", attacker.Name)
	humanoid:TakeDamage(finalDamage)

	if knockPower > 0 and knockDir then
		local victim = Players:GetPlayerFromCharacter(targetModel)
		if victim then
			Remotes.Knockback:FireClient(victim, knockDir, knockPower)
		end
	end

	effect(CFrame.new(root.Position), Color3.fromRGB(255, 90, 90), Vector3.new(2.5, 2.5, 2.5), 0.2)
	sendState(attacker)
	return true
end

local function setCooldown(st, key, duration)
	st.cooldowns[key] = workspace:GetServerTimeNow() + duration
end

local function onCooldown(st, key)
	local ready = st.cooldowns[key]
	return ready and workspace:GetServerTimeNow() < ready
end

local function buildWeapon(player, character)
	local data = SinnerData.get(getState(player).sinner)
	if not data then
		return
	end
	local weapon = data.Weapon

	local arm = character:FindFirstChild("RightHand") or character:FindFirstChild("Right Arm")
	if not arm then
		return
	end

	local old = character:FindFirstChild("Weapon")
	if old then
		old:Destroy()
	end

	local model = Instance.new("Model")
	model.Name = "Weapon"

	local function newPart(name, size, color, material)
		local part = Instance.new("Part")
		part.Name = name
		part.Size = size
		part.Color = color
		part.Material = material or Enum.Material.Metal
		part.CanCollide = false
		part.Massless = true
		return part
	end

	local handle = newPart("Handle", Vector3.new(0.35, 1.2, 0.35), weapon.Handle, Enum.Material.Wood)
	handle.CFrame = arm.CFrame * CFrame.new(0, -0.9, 0)

	local guard = newPart("Guard", Vector3.new(0.9, 0.25, 0.5), weapon.Handle)
	guard.CFrame = handle.CFrame * CFrame.new(0, 0.6, 0)

	local blade = newPart("Blade", Vector3.new(0.25, weapon.Length, weapon.Width), weapon.Color)
	blade.CFrame = handle.CFrame * CFrame.new(0, 0.65, 0) * CFrame.Angles(math.rad(-90), 0, 0) * CFrame.new(0, weapon.Length / 2, 0)

	local edge = newPart("Edge", Vector3.new(0.3, weapon.Length, weapon.Width * 0.35), weapon.Color)
	edge.Material = Enum.Material.Neon
	edge.CFrame = blade.CFrame * CFrame.new(0, 0, weapon.Width * 0.3)

	for _, part in ipairs({ handle, guard, blade, edge }) do
		part.Parent = model
	end

	local function weldTo(part0, part1)
		local weld = Instance.new("WeldConstraint")
		weld.Part0 = part0
		weld.Part1 = part1
		weld.Parent = part0
	end

	weldTo(arm, handle)
	weldTo(handle, guard)
	weldTo(handle, blade)
	weldTo(blade, edge)

	local a0 = Instance.new("Attachment")
	a0.Position = Vector3.new(0, weapon.Length / 2, 0)
	a0.Parent = blade

	local a1 = Instance.new("Attachment")
	a1.Position = Vector3.new(0, -weapon.Length / 2, 0)
	a1.Parent = blade

	local trail = Instance.new("Trail")
	trail.Attachment0 = a0
	trail.Attachment1 = a1
	trail.Color = ColorSequence.new(weapon.Color)
	trail.Lifetime = 0.15
	trail.Transparency = NumberSequence.new(0.4, 1)
	trail.LightEmission = 0.8
	trail.Parent = blade

	model.Parent = character
end

local function doAttack(player)
	local st = getState(player)
	if onCooldown(st, "M1") or st.blocking then
		return
	end
	setCooldown(st, "M1", M1.Cooldown)

	local now = workspace:GetServerTimeNow()
	if now > st.comboExpire then
		st.combo = 0
	end
	st.combo += 1
	st.comboExpire = now + M1.ComboWindow

	local isFinisher = st.combo >= M1.ComboSize
	if isFinisher then
		st.combo = 0
	end

	local character = player.Character
	local root = getRoot(character)
	if not root then
		return
	end

	local data = SinnerData.get(st.sinner)
	local reach = (data and data.M1Range) or 7
	local color = data and data.Weapon.Color or Color3.fromRGB(255, 255, 255)

	local damage = M1.Damage
	local knock = 0
	if isFinisher then
		damage *= M1.FinisherMultiplier
		knock = M1.Knockback
	end

	swingArc(root, color, reach)

	local look = root.CFrame.LookVector
	local hits = 0
	for _, model in ipairs(coneTargets(root, reach, M1.DotMin)) do
		local targetRoot = getRoot(model)
		if targetRoot then
			local dir = ((targetRoot.Position - root.Position) * Vector3.new(1, 0, 1))
			dir = dir.Magnitude > 0.1 and dir.Unit or look
			if applyHit(player, model, damage, dir, knock) then
				hits += 1
			end
		end
	end

	if isFinisher and hits > 0 then
		effect(root.CFrame * CFrame.new(0, 0.5, -reach * 0.6), Color3.fromRGB(255, 40, 40), Vector3.new(6, 1, 4), 0.3)
	end
end

local function doDash(player)
	local st = getState(player)
	if onCooldown(st, "Dash") or st.blocking then
		return
	end
	setCooldown(st, "Dash", DASH.Cooldown)

	local character = player.Character
	local root = getRoot(character)
	if not root then
		return
	end

	Remotes.Knockback:FireClient(player, root.CFrame.LookVector, DASH.Power, true)
	effect(root.CFrame, Color3.fromRGB(200, 200, 255), Vector3.new(2, 2, 4), 0.2)
	sendState(player)
end

local function doBuff(player, st, skill)
	st.boost = skill.Boost
	st.boostUntil = workspace:GetServerTimeNow() + skill.Duration

	local humanoid = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
	if humanoid then
		humanoid.WalkSpeed = skill.Speed
		task.delay(skill.Duration, function()
			if player.Parent == Players then
				local current = state[player]
				if current and workspace:GetServerTimeNow() >= current.boostUntil then
					current.boost = 1
					local hum = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
					if hum and not current.blocking then
						hum.WalkSpeed = BASE_WALKSPEED
					end
					sendState(player)
				end
			end
		end)
	end

	notify(player, skill.Name .. " kich hoat!", 2)
	effect(getRoot(player.Character).CFrame, Color3.fromRGB(120, 255, 150), Vector3.new(4, 4, 4), 0.4)
end

local function doProjectile(player, root, skill)
	local data = SinnerData.get(getState(player).sinner)
	local color = data and data.Weapon.Color or Color3.fromRGB(255, 255, 255)

	local part = Instance.new("Part")
	part.Size = Vector3.new(0.6, 0.6, 4)
	part.Material = Enum.Material.Neon
	part.Color = color
	part.Transparency = 0.1
	part.CanCollide = false
	part.Massless = true
	part.CFrame = root.CFrame * CFrame.new(0, 0.5, -2)
	part.Parent = workspace

	local velocity = Instance.new("BodyVelocity")
	velocity.MaxForce = Vector3.new(1e6, 1e6, 1e6)
	velocity.Velocity = root.CFrame.LookVector * skill.Speed
	velocity.Parent = part

	local hitOnce = false
	part.Touched:Connect(function(otherPart)
		if hitOnce then
			return
		end
		local model = otherPart:FindFirstAncestorOfClass("Model")
		if not model or model == player.Character then
			return
		end
		local humanoid = model:FindFirstChildOfClass("Humanoid")
		if not humanoid then
			return
		end
		hitOnce = true
		local dir = root.CFrame.LookVector
		applyHit(player, model, skill.Damage, dir, skill.Knockback or 25)
		part:Destroy()
	end)

	Debris:AddItem(part, 2)
	Debris:AddItem(velocity, 2)
end

local function doLunge(player, root, skill)
	Remotes.Knockback:FireClient(player, root.CFrame.LookVector, 55, true)
	local data = SinnerData.get(getState(player).sinner)
	local color = data and data.Weapon.Color or Color3.fromRGB(255, 255, 255)

	local hitPos = root.Position + root.CFrame.LookVector * (skill.Range * 0.55)
	effect(CFrame.new(hitPos), color, Vector3.new(4, 1.5, 6), 0.25)

	local look = root.CFrame.LookVector
	task.delay(0.12, function()
		if root.Parent then
			for _, model in ipairs(coneTargets(root, skill.Range, -0.2)) do
				local targetRoot = getRoot(model)
				if targetRoot then
					local dir = (targetRoot.Position - root.Position) * Vector3.new(1, 0, 1)
					dir = dir.Magnitude > 0.1 and dir.Unit or look
					applyHit(player, model, skill.Damage, dir, skill.Knockback or 25)
				end
			end
		end
	end)
end

local function doSkill(player, index)
	if index < 1 or index > 4 then
		return
	end

	local st = getState(player)
	local data = SinnerData.get(st.sinner)
	if not data then
		return
	end

	local skill = data.Skills[index]
	if not skill or onCooldown(st, "S" .. index) or st.blocking then
		return
	end
	setCooldown(st, "S" .. index, skill.Cooldown)

	local character = player.Character
	local root = getRoot(character)
	if not root then
		return
	end

	if skill.Type == "Cone" then
		local look = root.CFrame.LookVector
		local hitPos = root.Position + look * (skill.Range * 0.6)
		effect(CFrame.new(hitPos) * CFrame.Angles(0, 0, math.rad(math.random(-60, 60))), data.Weapon.Color, Vector3.new(4, 0.5, 4), 0.2)
		for _, model in ipairs(coneTargets(root, skill.Range, 0.3)) do
			local targetRoot = getRoot(model)
			if targetRoot then
				local dir = (targetRoot.Position - root.Position) * Vector3.new(1, 0, 1)
				dir = dir.Magnitude > 0.1 and dir.Unit or look
				applyHit(player, model, skill.Damage, dir, skill.Knockback or 25)
			end
		end
	elseif skill.Type == "Lunge" then
		doLunge(player, root, skill)
	elseif skill.Type == "AoE" then
		effect(root.CFrame, data.Weapon.Color, Vector3.new(skill.Radius, skill.Radius, skill.Radius), 0.3)
		for _, model in ipairs(sphereTargets(root.Position, skill.Radius)) do
			if model ~= character then
				local targetRoot = getRoot(model)
				local look = root.CFrame.LookVector
				if targetRoot then
					local dir = (targetRoot.Position - root.Position) * Vector3.new(1, 0, 1)
					dir = dir.Magnitude > 0.1 and dir.Unit or look
					applyHit(player, model, skill.Damage, dir, skill.Knockback or 25)
				end
			end
		end
	elseif skill.Type == "Projectile" then
		doProjectile(player, root, skill)
	elseif skill.Type == "Buff" then
		doBuff(player, st, skill)
	end

	sendState(player)
end

local function setBlocking(player, blocking)
	local st = getState(player)
	if st.blocking == blocking then
		return
	end
	st.blocking = blocking

	local humanoid = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
	if humanoid then
		humanoid.WalkSpeed = blocking and BLOCK.WalkSpeed or BASE_WALKSPEED
	end
	sendState(player)
end

local function selectSinner(player, name)
	if not SinnerData.get(name) then
		return
	end
	local st = getState(player)
	if st.sinner == name and player.Character then
		return
	end
	st.sinner = name
	player:SetAttribute("Sinner", name)
	notify(player, "Da chon " .. name .. " - " .. SinnerData.get(name).Weapon.Name, 3)
	player:LoadCharacter()
end

Remotes.Action.OnServerEvent:Connect(function(player, action, arg)
	if typeof(action) ~= "string" then
		return
	end

	if action == "Attack" then
		doAttack(player)
	elseif action == "Skill" then
		local index = tonumber(arg)
		if index then
			doSkill(player, math.floor(index))
		end
	elseif action == "Dash" then
		doDash(player)
	elseif action == "Block" then
		setBlocking(player, arg == true)
	elseif action == "SelectSinner" then
		if typeof(arg) == "string" then
			selectSinner(player, arg)
		end
	end
end)

local function onDied(victimModel)
	local humanoid = victimModel:FindFirstChildOfClass("Humanoid")
	local attackerName = humanoid and humanoid:GetAttribute("LastAttacker")
	if not attackerName then
		return
	end
	local attacker = Players:FindFirstChild(attackerName)
	if not attacker then
		return
	end

	local stats = attacker:FindFirstChild("leaderstats")
	local kills = stats and stats:FindFirstChild("Kills")
	if kills then
		kills.Value += 1
	end

	Remotes.Notify:FireAllClients(attackerName .. " da ha " .. victimModel.Name .. "!", 3)
end

local function onCharacterAdded(player, character)
	local st = getState(player)
	st.blocking = false
	st.combo = 0
	st.cooldowns = {}
	st.boost = 1
	st.boostUntil = 0

	local humanoid = character:WaitForChild("Humanoid", 10)
	if humanoid then
		humanoid.WalkSpeed = BASE_WALKSPEED
		humanoid.UseJumpPower = true
		humanoid.JumpPower = 50
		humanoid.Died:Once(function()
			onDied(character)
		end)
	end

	local arm = character:WaitForChild("RightHand", 5) or character:WaitForChild("Right Arm", 5)
	if arm then
		buildWeapon(player, character)
	end

	local data = SinnerData.get(st.sinner)
	if data then
		notify(player, "Vũ khí: " .. data.Weapon.Name, 3)
	end

	task.defer(sendState, player)
end

Players.PlayerAdded:Connect(function(player)
	local st = getState(player)
	player:SetAttribute("Sinner", st.sinner)

	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	local kills = Instance.new("IntValue")
	kills.Name = "Kills"
	kills.Parent = stats
	stats.Parent = player

	player.CharacterAdded:Connect(function(character)
		onCharacterAdded(player, character)
	end)
end)

Players.PlayerRemoving:Connect(function(player)
	state[player] = nil
end)

for _, player in ipairs(Players:GetPlayers()) do
	getState(player)
	player:SetAttribute("Sinner", state[player].sinner)
	player.CharacterAdded:Connect(function(character)
		onCharacterAdded(player, character)
	end)
	if player.Character then
		onCharacterAdded(player, player.Character)
	end
end
