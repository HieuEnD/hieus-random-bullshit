local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local SinnerData = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("SinnerData"))
local Remotes = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Remotes"))

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local BG = Color3.fromRGB(15, 13, 19)
local BG2 = Color3.fromRGB(30, 26, 38)
local STROKE = Color3.fromRGB(70, 62, 84)
local TEXT = Color3.fromRGB(238, 236, 245)
local DIM = Color3.fromRGB(165, 160, 178)
local RED = Color3.fromRGB(235, 60, 60)

local screenGui = Instance.new("ScreenGui")
screenGui.Name = "BattleGui"
screenGui.ResetOnSpawn = false
screenGui.IgnoreGuiInset = true
screenGui.Parent = playerGui

local function make(className, props, parent)
	local instance = Instance.new(className)
	for key, value in pairs(props) do
		instance[key] = value
	end
	instance.Parent = parent
	return instance
end

local function round(instance, radius)
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, radius)
	corner.Parent = instance
end

local function stroke(instance, color, thickness, transparency)
	local s = Instance.new("UIStroke")
	s.Color = color or STROKE
	s.Thickness = thickness or 1
	s.Transparency = transparency or 0.2
	s.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	s.Parent = instance
	return s
end

local function gradient(instance, top, bottom, rotation)
	local g = Instance.new("UIGradient")
	g.Color = ColorSequence.new(top, bottom)
	g.Rotation = rotation or 90
	g.Parent = instance
	return g
end

local function shadow(instance, size, transparency)
	local s = Instance.new("ImageLabel")
	s.Name = "Shadow"
	s.AnchorPoint = Vector2.new(0.5, 0.5)
	s.Position = UDim2.fromScale(0.5, 0.5)
	s.Size = UDim2.new(1, size, 1, size)
	s.BackgroundTransparency = 1
	s.Image = "rbxassetid://6014261993"
	s.ImageColor3 = Color3.fromRGB(0, 0, 0)
	s.ImageTransparency = transparency or 0.55
	s.ScaleType = Enum.ScaleType.Slice
	s.SliceCenter = Rect.new(49, 49, 450, 450)
	s.Parent = instance
	return s
end

local plate = make("Frame", {
	Name = "SinnerPlate",
	Position = UDim2.new(0, 16, 0, 14),
	Size = UDim2.new(0, 250, 0, 62),
	BackgroundColor3 = BG,
	BackgroundTransparency = 0.1,
	BorderSizePixel = 0,
}, screenGui)
round(plate, 10)
stroke(plate, STROKE, 1, 0.35)
shadow(plate, 12, 0.65)

local plateAccent = make("Frame", {
	Name = "Accent",
	Position = UDim2.new(0, 0, 0, 8),
	Size = UDim2.new(0, 4, 1, -16),
	BackgroundColor3 = Color3.fromRGB(255, 255, 255),
	BorderSizePixel = 0,
}, plate)
round(plateAccent, 2)

local sinnerName = make("TextLabel", {
	Name = "SinnerName",
	Position = UDim2.new(0, 16, 0, 6),
	Size = UDim2.new(1, -24, 0, 28),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBlack,
	Text = "",
	TextColor3 = TEXT,
	TextXAlignment = Enum.TextXAlignment.Left,
	TextSize = 20,
}, plate)

local weaponLabel = make("TextLabel", {
	Name = "WeaponLabel",
	Position = UDim2.new(0, 16, 0, 36),
	Size = UDim2.new(1, -24, 0, 18),
	BackgroundTransparency = 1,
	Font = Enum.Font.Gotham,
	Text = "",
	TextColor3 = DIM,
	TextXAlignment = Enum.TextXAlignment.Left,
	TextSize = 13,
}, plate)

local selectButton = make("TextButton", {
	Name = "SelectButton",
	Position = UDim2.new(0, 16, 0, 86),
	Size = UDim2.new(0, 150, 0, 30),
	BackgroundColor3 = BG2,
	BackgroundTransparency = 0.1,
	Font = Enum.Font.GothamBold,
	Text = "SINNERS  [T]",
	TextColor3 = TEXT,
	TextSize = 13,
	AutoButtonColor = false,
}, screenGui)
round(selectButton, 8)
stroke(selectButton, STROKE, 1, 0.35)

local healthBack = make("Frame", {
	Name = "HealthBack",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -124),
	Size = UDim2.new(0, 400, 0, 18),
	BackgroundColor3 = BG,
	BackgroundTransparency = 0.15,
	BorderSizePixel = 0,
}, screenGui)
round(healthBack, 9)
stroke(healthBack, STROKE, 1, 0.35)

local healthFill = make("Frame", {
	Name = "HealthFill",
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = Color3.fromRGB(235, 70, 70),
	BorderSizePixel = 0,
}, healthBack)
round(healthFill, 9)
gradient(healthFill, Color3.fromRGB(255, 120, 110), Color3.fromRGB(215, 45, 55))

local healthText = make("TextLabel", {
	Name = "HealthText",
	Size = UDim2.fromScale(1, 1),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBold,
	Text = "",
	TextColor3 = TEXT,
	TextSize = 12,
	ZIndex = 3,
}, healthBack)

local boostLabel = make("TextLabel", {
	Name = "BoostLabel",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -148),
	Size = UDim2.new(0, 400, 0, 18),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBlack,
	Text = "",
	TextColor3 = Color3.fromRGB(140, 255, 170),
	TextSize = 13,
}, screenGui)

local skillBar = make("Frame", {
	Name = "SkillBar",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -18),
	Size = UDim2.new(0, 620, 0, 92),
	BackgroundTransparency = 1,
}, screenGui)

make("UIListLayout", {
	FillDirection = Enum.FillDirection.Horizontal,
	HorizontalAlignment = Enum.HorizontalAlignment.Center,
	VerticalAlignment = Enum.VerticalAlignment.Center,
	Padding = UDim.new(0, 10),
	SortOrder = Enum.SortOrder.LayoutOrder,
}, skillBar)

local cooldownSlots = {}

local function makeSlot(order, keyText, skillName, accent, slotKey, isSkill)
	local size = isSkill and 74 or 64

	local slot = make("Frame", {
		Name = "Slot" .. slotKey,
		Size = UDim2.new(0, size, 0, size),
		BackgroundColor3 = BG,
		BackgroundTransparency = 0.08,
		BorderSizePixel = 0,
		LayoutOrder = order,
	}, skillBar)
	round(slot, 12)

	local slotStroke = stroke(slot, STROKE, 2, 0.25)
	shadow(slot, 10, 0.6)

	local keyTag = make("TextLabel", {
		Name = "Key",
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -6, 0, 4),
		Size = UDim2.new(0, 30, 0, 18),
		BackgroundTransparency = 1,
		Font = Enum.Font.GothamBlack,
		Text = keyText,
		TextColor3 = accent,
		TextSize = isSkill and 18 or 14,
		TextXAlignment = Enum.TextXAlignment.Right,
		ZIndex = 2,
	}, slot)

	local nameTag = make("TextLabel", {
		Name = "SkillName",
		Position = UDim2.new(0, 4, 1, -20),
		Size = UDim2.new(1, -8, 0, 16),
		BackgroundTransparency = 1,
		Font = Enum.Font.GothamBold,
		Text = skillName,
		TextColor3 = DIM,
		TextSize = 9,
		TextWrapped = true,
		ZIndex = 2,
	}, slot)

	local overlay = make("Frame", {
		Name = "Cooldown",
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.fromScale(0, 1),
		Size = UDim2.fromScale(1, 0),
		BackgroundColor3 = Color3.fromRGB(8, 6, 12),
		BackgroundTransparency = 0.3,
		BorderSizePixel = 0,
		ClipsDescendants = true,
		ZIndex = 3,
	}, slot)
	round(overlay, 12)

	local cdText = make("TextLabel", {
		Name = "CooldownText",
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -4),
		Size = UDim2.new(1, 0, 0, 24),
		BackgroundTransparency = 1,
		Font = Enum.Font.GothamBlack,
		Text = "",
		TextColor3 = TEXT,
		TextSize = 20,
		ZIndex = 4,
	}, overlay)

	cooldownSlots[slotKey] = {
		slot = slot,
		slotStroke = slotStroke,
		keyTag = keyTag,
		nameTag = nameTag,
		overlay = overlay,
		cdText = cdText,
		accent = accent,
		cdEnd = nil,
		cdDuration = 1,
	}

	return cooldownSlots[slotKey]
end

makeSlot(1, "LMB", "Tấn công", Color3.fromRGB(230, 230, 240), "M1", false)
makeSlot(2, "Q", "Lướt", Color3.fromRGB(150, 170, 255), "Dash", false)

local skillSlotKeys = { "S1", "S2", "S3", "S4" }
local skillSlotKeyLabels = { "1", "2", "3", "4" }
local skillSlotFrames = {}

for i = 1, 4 do
	skillSlotFrames[i] = makeSlot(2 + i, skillSlotKeyLabels[i], "", Color3.fromRGB(255, 200, 110), skillSlotKeys[i], true)
end

local killFeed = make("Frame", {
	Name = "KillFeed",
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -16, 0, 14),
	Size = UDim2.new(0, 330, 0, 240),
	BackgroundTransparency = 1,
}, screenGui)

make("UIListLayout", {
	HorizontalAlignment = Enum.HorizontalAlignment.Right,
	Padding = UDim.new(0, 6),
	SortOrder = Enum.SortOrder.LayoutOrder,
}, killFeed)

local function addFeedMessage(text, duration)
	local message = make("Frame", {
		Size = UDim2.new(0, 330, 0, 28),
		BackgroundColor3 = BG,
		BackgroundTransparency = 0.15,
		BorderSizePixel = 0,
		LayoutOrder = -workspace:GetServerTimeNow(),
	}, killFeed)
	round(message, 8)
	stroke(message, STROKE, 1, 0.4)

	make("Frame", {
		Size = UDim2.new(0, 3, 1, -10),
		Position = UDim2.new(0, 6, 0, 5),
		BackgroundColor3 = RED,
		BorderSizePixel = 0,
	}, message)

	make("TextLabel", {
		Position = UDim2.new(0, 18, 0, 0),
		Size = UDim2.new(1, -24, 1, 0),
		BackgroundTransparency = 1,
		Font = Enum.Font.GothamBold,
		Text = text,
		TextColor3 = TEXT,
		TextSize = 12,
		TextTruncate = Enum.TextTruncate.AtEnd,
		TextXAlignment = Enum.TextXAlignment.Left,
	}, message)

	task.delay(duration or 3, function()
		local tween = TweenService:Create(message, TweenInfo.new(0.4), { BackgroundTransparency = 1 })
		tween:Play()
		tween.Completed:Once(function()
			message:Destroy()
		end)
	end)
end

local selectPanel = make("Frame", {
	Name = "SelectPanel",
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5),
	Size = UDim2.new(0, 620, 0, 460),
	BackgroundColor3 = BG,
	BackgroundTransparency = 0.05,
	BorderSizePixel = 0,
	Visible = false,
}, screenGui)
round(selectPanel, 14)
stroke(selectPanel, STROKE, 1, 0.3)
shadow(selectPanel, 20, 0.6)

local header = make("Frame", {
	Name = "Header",
	Size = UDim2.new(1, 0, 0, 54),
	BackgroundColor3 = BG2,
	BorderSizePixel = 0,
}, selectPanel)
round(header, 14)
gradient(header, Color3.fromRGB(60, 30, 40), BG2)

make("TextLabel", {
	Size = UDim2.new(1, 0, 1, 0),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBlack,
	Text = "CHỌN SINNER",
	TextColor3 = TEXT,
	TextSize = 22,
}, header)

local grid = make("Frame", {
	Position = UDim2.new(0, 20, 0, 66),
	Size = UDim2.new(1, -40, 1, -86),
	BackgroundTransparency = 1,
}, selectPanel)

make("UIGridLayout", {
	CellSize = UDim2.new(0, 132, 0, 78),
	CellPadding = UDim2.new(0, 10, 0, 10),
	SortOrder = Enum.SortOrder.LayoutOrder,
}, grid)

for order, name in ipairs(SinnerData.order()) do
	local data = SinnerData.get(name)
	local button = make("TextButton", {
		BackgroundColor3 = BG2,
		BackgroundTransparency = 0.1,
		BorderSizePixel = 0,
		Font = Enum.Font.GothamBold,
		Text = name .. "\n" .. data.Weapon.Name,
		TextColor3 = data.Color,
		TextSize = 12,
		TextWrapped = true,
		LayoutOrder = order,
		AutoButtonColor = false,
	}, grid)
	round(button, 10)

	local buttonStroke = stroke(button, STROKE, 1, 0.35)

	button.MouseEnter:Connect(function()
		TweenService:Create(button, TweenInfo.new(0.15), { BackgroundColor3 = Color3.fromRGB(48, 40, 58) }):Play()
		buttonStroke.Color = data.Color
		buttonStroke.Transparency = 0
	end)

	button.MouseLeave:Connect(function()
		TweenService:Create(button, TweenInfo.new(0.15), { BackgroundColor3 = BG2 }):Play()
		buttonStroke.Color = STROKE
		buttonStroke.Transparency = 0.35
	end)

	button.MouseButton1Click:Connect(function()
		Remotes.Action:FireServer("SelectSinner", name)
		selectPanel.Visible = false
	end)
end

local function togglePanel(force)
	selectPanel.Visible = force == nil and (not selectPanel.Visible) or force
end

selectButton.MouseButton1Click:Connect(function()
	togglePanel()
end)

local function refreshSkillNames()
	local currentSinner = player:GetAttribute("Sinner")
	local data = SinnerData.get(currentSinner)
	if not data then
		return
	end

	plateAccent.BackgroundColor3 = data.Color
	sinnerName.Text = currentSinner
	sinnerName.TextColor3 = data.Color
	weaponLabel.Text = data.Weapon.Name

	for i = 1, 4 do
		local slot = skillSlotFrames[i]
		slot.nameTag.Text = data.Skills[i].Name
		slot.keyTag.TextColor3 = data.Color
		slot.slotStroke.Color = data.Color
		slot.slotStroke.Transparency = 0.35
	end
end

player:GetAttributeChangedSignal("Sinner"):Connect(refreshSkillNames)
refreshSkillNames()

local combatState = nil

Remotes.State.OnClientEvent:Connect(function(newState)
	combatState = newState
	refreshSkillNames()
end)

Remotes.Notify.OnClientEvent:Connect(function(text, duration)
	addFeedMessage(text, duration)
end)

local function updateHealth()
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if not humanoid then
		healthFill.Size = UDim2.fromScale(0, 1)
		healthText.Text = ""
		return
	end
	local ratio = math.clamp(humanoid.Health / math.max(1, humanoid.MaxHealth), 0, 1)
	local targetSize = UDim2.fromScale(ratio, 1)
	if healthFill.Size.X.Scale ~= ratio then
		TweenService:Create(healthFill, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Size = targetSize }):Play()
	end
	healthText.Text = string.format("%d / %d", math.ceil(humanoid.Health), humanoid.MaxHealth)
end

local function bindCharacter(character)
	local humanoid = character:WaitForChild("Humanoid", 10)
	if not humanoid then
		return
	end
	humanoid.HealthChanged:Connect(updateHealth)
	humanoid:GetPropertyChangedSignal("MaxHealth"):Connect(updateHealth)
	updateHealth()
end

if player.Character then
	bindCharacter(player.Character)
end
player.CharacterAdded:Connect(bindCharacter)

local UserInputService = game:GetService("UserInputService")
UserInputService.InputBegan:Connect(function(input, gameProcessed)
	if gameProcessed then
		return
	end
	if input.KeyCode == Enum.KeyCode.T then
		togglePanel()
	end
end)

RunService.RenderStepped:Connect(function()
	if not combatState then
		return
	end
	local now = workspace:GetServerTimeNow()

	for key, slot in pairs(cooldownSlots) do
		local readyTime = combatState.Cooldowns[key]
		if readyTime and readyTime > now then
			local remaining = readyTime - now
			if slot.cdEnd ~= readyTime then
				slot.cdEnd = readyTime
				slot.cdDuration = remaining
			end
			local ratio = math.clamp(remaining / math.max(slot.cdDuration, 0.05), 0, 1)
			slot.overlay.Size = UDim2.fromScale(1, ratio)
			slot.cdText.Text = string.format("%.1f", remaining)
			slot.slotStroke.Transparency = 0.7
		else
			slot.cdEnd = nil
			slot.overlay.Size = UDim2.fromScale(1, 0)
			slot.cdText.Text = ""
			slot.slotStroke.Transparency = key == "M1" and 0.7 or 0.35
		end
	end

	boostLabel.Text = combatState.BoostUntil > now and "STANCE ACTIVE" or ""
end)
