local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local SinnerData = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("SinnerData"))
local Remotes = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Remotes"))

local player = Players.LocalPlayer

local playerGui = player:WaitForChild("PlayerGui")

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

local sinnerLabel = make("TextLabel", {
	Name = "SinnerLabel",
	Position = UDim2.new(0, 16, 0, 12),
	Size = UDim2.new(0, 320, 0, 56),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBlack,
	Text = "",
	TextColor3 = Color3.fromRGB(255, 255, 255),
	TextXAlignment = Enum.TextXAlignment.Left,
	TextSize = 24,
}, screenGui)

local weaponLabel = make("TextLabel", {
	Name = "WeaponLabel",
	Position = UDim2.new(0, 16, 0, 60),
	Size = UDim2.new(0, 320, 0, 22),
	BackgroundTransparency = 1,
	Font = Enum.Font.Gotham,
	Text = "",
	TextColor3 = Color3.fromRGB(190, 190, 200),
	TextXAlignment = Enum.TextXAlignment.Left,
	TextSize = 15,
}, screenGui)

local selectButton = make("TextButton", {
	Name = "SelectButton",
	Position = UDim2.new(0, 16, 0, 92),
	Size = UDim2.new(0, 180, 0, 32),
	BackgroundColor3 = Color3.fromRGB(35, 30, 40),
	BackgroundTransparency = 0.2,
	Font = Enum.Font.GothamBold,
	Text = "SINNER [T]",
	TextColor3 = Color3.fromRGB(255, 90, 90),
	TextSize = 14,
}, screenGui)
round(selectButton, 6)

local healthBack = make("Frame", {
	Name = "HealthBack",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -110),
	Size = UDim2.new(0, 420, 0, 22),
	BackgroundColor3 = Color3.fromRGB(25, 20, 25),
	BackgroundTransparency = 0.25,
	BorderSizePixel = 0,
}, screenGui)
round(healthBack, 5)

local healthFill = make("Frame", {
	Name = "HealthFill",
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = Color3.fromRGB(230, 60, 60),
	BorderSizePixel = 0,
}, healthBack)
round(healthFill, 5)

local healthText = make("TextLabel", {
	Name = "HealthText",
	Size = UDim2.fromScale(1, 1),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBold,
	Text = "100/100",
	TextColor3 = Color3.fromRGB(255, 255, 255),
	TextSize = 14,
	ZIndex = 2,
}, healthBack)

local boostLabel = make("TextLabel", {
	Name = "BoostLabel",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -134),
	Size = UDim2.new(0, 420, 0, 20),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBold,
	Text = "",
	TextColor3 = Color3.fromRGB(140, 255, 160),
	TextSize = 14,
}, screenGui)

local skillBar = make("Frame", {
	Name = "SkillBar",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -14),
	Size = UDim2.new(0, 470, 0, 78),
	BackgroundTransparency = 1,
}, screenGui)

local listLayout = make("UIListLayout", {
	FillDirection = Enum.FillDirection.Horizontal,
	HorizontalAlignment = Enum.HorizontalAlignment.Center,
	VerticalAlignment = Enum.VerticalAlignment.Center,
	Padding = UDim.new(0, 8),
}, skillBar)

local cooldownSlots = {}

local function makeSlot(keyLabel, skillName, color, slotKey)
	local slot = make("Frame", {
		Size = UDim2.new(0, 64, 0, 64),
		BackgroundColor3 = Color3.fromRGB(30, 26, 34),
		BackgroundTransparency = 0.15,
		BorderSizePixel = 0,
	}, skillBar)
	round(slot, 8)

	local keyTag = make("TextLabel", {
		Size = UDim2.new(1, 0, 0, 18),
		BackgroundTransparency = 1,
		Font = Enum.Font.GothamBold,
		Text = keyLabel,
		TextColor3 = color,
		TextSize = 13,
	}, slot)

	local nameTag = make("TextLabel", {
		Position = UDim2.new(0, 2, 1, -22),
		Size = UDim2.new(1, -4, 0, 20),
		BackgroundTransparency = 1,
		Font = Enum.Font.Gotham,
		Text = skillName,
		TextColor3 = Color3.fromRGB(210, 210, 220),
		TextSize = 10,
		TextTruncate = Enum.TextTruncate.AtEnd,
		TextWrapped = true,
	}, slot)

	local overlay = make("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(10, 8, 12),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		ZIndex = 3,
	}, slot)
	round(overlay, 8)

	local overlayText = make("TextLabel", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Font = Enum.Font.GothamBold,
		Text = "",
		TextColor3 = Color3.fromRGB(255, 255, 255),
		TextSize = 18,
		ZIndex = 4,
	}, overlay)

	cooldownSlots[slotKey] = { overlay = overlay, text = overlayText }
	return slot
end

makeSlot("LMB", "Chém", Color3.fromRGB(255, 255, 255), "M1")
makeSlot("Q", "Lướt", Color3.fromRGB(160, 160, 255), "Dash")

local skillSlotKeys = { "S1", "S2", "S3", "S4" }
local skillSlotKeyLabels = { "Z", "X", "C", "V" }
local skillSlotFrames = {}

for i = 1, 4 do
	local slotFrame = makeSlot(skillSlotKeyLabels[i], "", Color3.fromRGB(255, 200, 100), skillSlotKeys[i])
	local nameTag
	for _, child in ipairs(slotFrame:GetChildren()) do
		if child:IsA("TextLabel") and child.TextSize == 10 then
			nameTag = child
		end
	end
	skillSlotFrames[i] = { frame = slotFrame, nameTag = nameTag }
end

local killFeed = make("Frame", {
	Name = "KillFeed",
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -16, 0, 12),
	Size = UDim2.new(0, 320, 0, 220),
	BackgroundTransparency = 1,
}, screenGui)

make("UIListLayout", {
	HorizontalAlignment = Enum.HorizontalAlignment.Right,
	Padding = UDim.new(0, 6),
	SortOrder = Enum.SortOrder.LayoutOrder,
}, killFeed)

local function addFeedMessage(text, duration)
	local message = make("TextLabel", {
		Size = UDim2.new(0, 320, 0, 26),
		BackgroundColor3 = Color3.fromRGB(30, 25, 35),
		BackgroundTransparency = 0.25,
		Font = Enum.Font.GothamBold,
		Text = text,
		TextColor3 = Color3.fromRGB(240, 240, 245),
		TextSize = 13,
		TextTruncate = Enum.TextTruncate.AtEnd,
		LayoutOrder = -workspace:GetServerTimeNow(),
	}, killFeed)
	round(message, 6)

	task.delay(duration or 3, function()
		local tween = TweenService:Create(message, TweenInfo.new(0.4), { BackgroundTransparency = 1, TextTransparency = 1 })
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
	Size = UDim2.new(0, 560, 0, 420),
	BackgroundColor3 = Color3.fromRGB(22, 18, 26),
	BackgroundTransparency = 0.08,
	BorderSizePixel = 0,
	Visible = false,
}, screenGui)
round(selectPanel, 10)

make("TextLabel", {
	Size = UDim2.new(1, 0, 0, 46),
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBlack,
	Text = "CHỌN SINNER",
	TextColor3 = Color3.fromRGB(255, 90, 90),
	TextSize = 22,
}, selectPanel)

local grid = make("Frame", {
	Position = UDim2.new(0, 20, 0, 56),
	Size = UDim2.new(1, -40, 1, -76),
	BackgroundTransparency = 1,
}, selectPanel)

make("UIGridLayout", {
	CellSize = UDim2.new(0, 122, 0, 70),
	CellPadding = UDim2.new(0, 10, 0, 10),
	SortOrder = Enum.SortOrder.LayoutOrder,
}, grid)

for order, name in ipairs(SinnerData.order()) do
	local data = SinnerData.get(name)
	local button = make("TextButton", {
		BackgroundColor3 = Color3.fromRGB(40, 34, 48),
		BorderSizePixel = 0,
		Font = Enum.Font.GothamBold,
		Text = name .. "\n" .. data.Weapon.Name,
		TextColor3 = data.Color,
		TextSize = 12,
		TextWrapped = true,
		LayoutOrder = order,
	}, grid)
	round(button, 8)

	button.MouseButton1Click:Connect(function()
		Remotes.Action:FireServer("SelectSinner", name)
		selectPanel.Visible = false
	end)
end

local panelOpen = false

local function togglePanel(force)
	panelOpen = force == nil and (not panelOpen) or force
	selectPanel.Visible = panelOpen
end

selectButton.MouseButton1Click:Connect(function()
	togglePanel()
end)

local function refreshSkillNames()
	local sinnerName = player:GetAttribute("Sinner")
	local data = SinnerData.get(sinnerName)
	if not data then
		return
	end

	sinnerLabel.Text = sinnerName
	sinnerLabel.TextColor3 = data.Color
	weaponLabel.Text = "Vũ khí: " .. data.Weapon.Name

	for i = 1, 4 do
		if skillSlotFrames[i].nameTag then
			skillSlotFrames[i].nameTag.Text = data.Skills[i].Name
		end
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
	healthFill.Size = UDim2.fromScale(ratio, 1)
	healthText.Text = string.format("%d/%d", math.ceil(humanoid.Health), humanoid.MaxHealth)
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

RunService.RenderStepped:Connect(function()
	if not combatState then
		return
	end
	local now = workspace:GetServerTimeNow()

	for key, slot in pairs(cooldownSlots) do
		local readyTime = combatState.Cooldowns[key]
		local remaining = readyTime and (readyTime - now) or 0
		if remaining > 0 then
			slot.overlay.BackgroundTransparency = 0.35
			slot.overlay.Text = string.format("%.1f", remaining)
		else
			slot.overlay.BackgroundTransparency = 1
			slot.overlay.Text = ""
		end
	end

	if combatState.BoostUntil > now then
		boostLabel.Text = "STANCE KÍCH HOẠT"
	else
		boostLabel.Text = ""
	end
end)
