local ARENA_SIZE = 220
local WALL_HEIGHT = 24
local DUMMY_COUNT = 5

local function makePart(props)
	local part = Instance.new("Part")
	part.Anchored = true
	part.TopSurface = Enum.SurfaceType.Smooth
	part.BottomSurface = Enum.SurfaceType.Smooth
	for key, value in pairs(props) do
		part[key] = value
	end
	return part
end

local function makeDummy(name, position)
	local model = Instance.new("Model")
	model.Name = name

	local root = makePart({
		Name = "HumanoidRootPart",
		Size = Vector3.new(2, 2, 1),
		Color = Color3.fromRGB(120, 120, 120),
		Material = Enum.Material.SmoothPlastic,
		CFrame = CFrame.new(position),
	})
	root.Parent = model

	local torso = makePart({
		Name = "Torso",
		Size = Vector3.new(2, 2, 1),
		Color = Color3.fromRGB(200, 60, 60),
		Material = Enum.Material.SmoothPlastic,
		CFrame = CFrame.new(position),
	})
	torso.Parent = model

	local head = makePart({
		Name = "Head",
		Size = Vector3.new(1.5, 1.5, 1.5),
		Color = Color3.fromRGB(235, 205, 175),
		Material = Enum.Material.SmoothPlastic,
		CFrame = CFrame.new(position + Vector3.new(0, 1.75, 0)),
	})
	head.Parent = model

	local weld = Instance.new("WeldConstraint")
	weld.Part0 = root
	weld.Part1 = torso
	weld.Parent = root

	local weld2 = Instance.new("WeldConstraint")
	weld2.Part0 = root
	weld2.Part1 = head
	weld2.Parent = root

	local humanoid = Instance.new("Humanoid")
	humanoid.MaxHealth = 200
	humanoid.Health = 200
	humanoid.WalkSpeed = 0
	humanoid.Parent = model

	root.Transparency = 1
	root.CanCollide = false
	model.PrimaryPart = root
	model.Parent = workspace:WaitForChild("Dummies")
end

local function buildArena()
	local arena = makePart({
		Name = "Arena",
		Size = Vector3.new(ARENA_SIZE, 2, ARENA_SIZE),
		Color = Color3.fromRGB(45, 40, 45),
		Material = Enum.Material.Slate,
		CFrame = CFrame.new(0, 0, 0),
	})
	arena.Parent = workspace

	local plaza = makePart({
		Name = "CenterPlaza",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(2, 60, 60),
		Color = Color3.fromRGB(120, 30, 40),
		Material = Enum.Material.Marble,
		CFrame = CFrame.new(0, 1.05, 0) * CFrame.Angles(0, 0, math.rad(90)),
	})
	plaza.Parent = workspace

	local half = ARENA_SIZE / 2
	local wallColor = Color3.fromRGB(30, 25, 30)
	local walls = {
		{ CFrame.new(0, WALL_HEIGHT / 2, -half), Vector3.new(ARENA_SIZE + 4, WALL_HEIGHT, 2) },
		{ CFrame.new(0, WALL_HEIGHT / 2, half), Vector3.new(ARENA_SIZE + 4, WALL_HEIGHT, 2) },
		{ CFrame.new(-half, WALL_HEIGHT / 2, 0), Vector3.new(2, WALL_HEIGHT, ARENA_SIZE + 4) },
		{ CFrame.new(half, WALL_HEIGHT / 2, 0), Vector3.new(2, WALL_HEIGHT, ARENA_SIZE + 4) },
	}
	for _, wall in ipairs(walls) do
		makePart({
			Size = wall[2],
			Color = wallColor,
			Material = Enum.Material.Concrete,
			CFrame = wall[1],
		}).Parent = workspace
	end

	for i = 1, 8 do
		local angle = (i / 8) * math.pi * 2
		local position = Vector3.new(math.cos(angle) * 75, 13, math.sin(angle) * 75)
		local pillar = makePart({
			Size = Vector3.new(6, 26, 6),
			Color = Color3.fromRGB(55, 45, 55),
			Material = Enum.Material.Basalt,
			CFrame = CFrame.new(position),
		})
		pillar.Parent = workspace

		local glow = makePart({
			Size = Vector3.new(6.4, 1.2, 6.4),
			Color = Color3.fromRGB(255, 50, 50),
			Material = Enum.Material.Neon,
			CFrame = CFrame.new(position + Vector3.new(0, 13.5, 0)),
		})
		glow.Parent = workspace
	end

	local sign = makePart({
		Size = Vector3.new(30, 8, 1),
		Color = Color3.fromRGB(20, 20, 25),
		Material = Enum.Material.Metal,
		CFrame = CFrame.new(0, 16, -half + 3),
	})
	sign.Parent = workspace

	local gui = Instance.new("SurfaceGui")
	gui.Face = Enum.NormalId.Back
	gui.CanvasSize = Vector2.new(800, 200)
	gui.Parent = sign

	local label = Instance.new("TextLabel")
	label.Size = UDim2.fromScale(1, 1)
	label.BackgroundTransparency = 1
	label.Font = Enum.Font.GothamBlack
	label.Text = "LIMBUS BATTLEGROUNDS"
	label.TextColor3 = Color3.fromRGB(255, 60, 60)
	label.TextScaled = true
	label.Parent = gui
end

local function buildSpawns()
	for i = 1, 4 do
		local angle = (i / 4) * math.pi * 2 + math.pi / 4
		local spawn = Instance.new("SpawnLocation")
		spawn.Size = Vector3.new(8, 1, 8)
		spawn.Anchored = true
		spawn.Neutral = true
		spawn.Duration = 0
		spawn.Color = Color3.fromRGB(90, 80, 90)
		spawn.Material = Enum.Material.Concrete
		spawn.CFrame = CFrame.new(math.cos(angle) * 90, 1.5, math.sin(angle) * 90)
		spawn.Parent = workspace
	end
end

local lighting = game:GetService("Lighting")
lighting.ClockTime = 18
lighting.Brightness = 2
lighting.Ambient = Color3.fromRGB(70, 60, 80)
lighting.OutdoorAmbient = Color3.fromRGB(90, 80, 100)
lighting.FogColor = Color3.fromRGB(60, 45, 55)
lighting.FogEnd = 500

local dummiesFolder = Instance.new("Folder")
dummiesFolder.Name = "Dummies"
dummiesFolder.Parent = workspace

buildArena()
buildSpawns()

local dummyPositions = {
	Vector3.new(35, 4, 35),
	Vector3.new(-35, 4, 35),
	Vector3.new(35, 4, -35),
	Vector3.new(-35, 4, -35),
	Vector3.new(0, 4, -50),
}
for i, position in ipairs(dummyPositions) do
	makeDummy("Training Dummy " .. i, position)
end
