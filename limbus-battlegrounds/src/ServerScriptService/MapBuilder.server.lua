local rng = Random.new()

local ASPHALT = Color3.fromRGB(58, 60, 66)
local SIDEWALK = Color3.fromRGB(150, 148, 152)
local WINDOW = Color3.fromRGB(175, 215, 255)
local MARBLE = Color3.fromRGB(205, 198, 188)
local CRIMSON = Color3.fromRGB(130, 35, 45)
local LAMP_WARM = Color3.fromRGB(255, 235, 195)

local BUILDING_COLORS = {
	Color3.fromRGB(198, 190, 178),
	Color3.fromRGB(172, 182, 196),
	Color3.fromRGB(192, 172, 162),
	Color3.fromRGB(162, 174, 168),
	Color3.fromRGB(185, 180, 195),
	Color3.fromRGB(175, 165, 150),
}

local function makePart(name, size, color, material, cframe)
	local part = Instance.new("Part")
	part.Name = name
	part.Anchored = true
	part.TopSurface = Enum.SurfaceType.Smooth
	part.BottomSurface = Enum.SurfaceType.Smooth
	part.Size = size
	part.Color = color
	part.Material = material
	part.CFrame = cframe
	part.Parent = workspace
	return part
end

local function makeDummy(name, position)
	local model = Instance.new("Model")
	model.Name = name

	local root = Instance.new("Part")
	root.Name = "HumanoidRootPart"
	root.Size = Vector3.new(2, 2, 1)
	root.Transparency = 1
	root.CanCollide = false
	root.Anchored = true
	root.CFrame = CFrame.new(position)
	root.Parent = model

	local torso = Instance.new("Part")
	torso.Name = "Torso"
	torso.Size = Vector3.new(2, 2, 1)
	torso.Color = Color3.fromRGB(200, 60, 60)
	torso.Material = Enum.Material.SmoothPlastic
	torso.Anchored = true
	torso.CFrame = CFrame.new(position)
	torso.Parent = model

	local head = Instance.new("Part")
	head.Name = "Head"
	head.Size = Vector3.new(1.5, 1.5, 1.5)
	head.Color = Color3.fromRGB(235, 205, 175)
	head.Material = Enum.Material.SmoothPlastic
	head.Anchored = true
	head.CFrame = CFrame.new(position + Vector3.new(0, 1.75, 0))
	head.Parent = model

	local humanoid = Instance.new("Humanoid")
	humanoid.MaxHealth = 200
	humanoid.Health = 200
	humanoid.WalkSpeed = 0
	humanoid.Parent = model

	model.PrimaryPart = root
	model.Parent = workspace:WaitForChild("Dummies")
end

local function buildLighting()
	local lighting = game:GetService("Lighting")
	lighting.ClockTime = 14
	lighting.Brightness = 3
	lighting.GlobalShadows = true
	lighting.Ambient = Color3.fromRGB(140, 140, 150)
	lighting.OutdoorAmbient = Color3.fromRGB(170, 170, 180)
	lighting.FogEnd = 100000
	lighting.ExposureCompensation = 0.15
	lighting.EnvironmentDiffuseScale = 1
	lighting.EnvironmentSpecularScale = 1

	local sky = Instance.new("Sky")
	sky.SunAngularSize = 18
	sky.Parent = lighting
end

local function buildRoads()
	for _, axis in ipairs({ "X", "Z" }) do
		local isX = axis == "X"

		local roadSize = isX and Vector3.new(400, 0.4, 18) or Vector3.new(18, 0.4, 400)
		makePart("Road", roadSize, ASPHALT, Enum.Material.Asphalt, CFrame.new(0, 0.2, 0))

		for d = -190, 190, 12 do
			if math.abs(d) > 52 then
				local dashSize = isX and Vector3.new(6, 0.05, 0.5) or Vector3.new(0.5, 0.05, 6)
				local pos = isX and Vector3.new(d, 0.45, 0) or Vector3.new(0, 0.45, d)
				makePart("Dash", dashSize, Color3.fromRGB(230, 230, 220), Enum.Material.SmoothPlastic, CFrame.new(pos))
			end
		end

		for side = -1, 1 do
			local walkSize = isX and Vector3.new(400, 0.6, 6) or Vector3.new(6, 0.6, 400)
			local walkPos = isX and Vector3.new(0, 0.3, side * 12) or Vector3.new(side * 12, 0.3, 0)
			makePart("Sidewalk", walkSize, SIDEWALK, Enum.Material.Concrete, CFrame.new(walkPos))
		end
	end
end

local function buildBuilding(cx, cz, facesRoadZ)
	local height = rng:NextInteger(22, 58)
	local width = rng:NextInteger(22, 28)
	local depth = rng:NextInteger(22, 28)
	local color = BUILDING_COLORS[rng:NextInteger(1, #BUILDING_COLORS)]
	local center = Vector3.new(cx, height / 2, cz)

	makePart("Building", Vector3.new(width, height, depth), color, Enum.Material.Concrete, CFrame.new(center))
	makePart("Roof", Vector3.new(width + 1.2, 1, depth + 1.2), Color3.fromRGB(82, 82, 90), Enum.Material.Concrete, CFrame.new(center + Vector3.new(0, height / 2 + 0.5, 0)))

	local windowSize, windowOffset
	for i = -1, 1 do
		if facesRoadZ then
			local side = (cz > 0) and -1 or 1
			windowSize = Vector3.new(0.35, height * 0.55, 0.3)
			windowOffset = Vector3.new(i * width * 0.28, 0, side * (depth / 2 + 0.08))
		else
			local side = (cx > 0) and -1 or 1
			windowSize = Vector3.new(0.3, height * 0.55, 0.35)
			windowOffset = Vector3.new(side * (width / 2 + 0.08), 0, i * depth * 0.28)
		end
		makePart("Window", windowSize, WINDOW, Enum.Material.Neon, CFrame.new(center + windowOffset))
	end
end

local function buildCityBlocks()
	for _, x in ipairs({ -160, -120, -80, 80, 120, 160 }) do
		for _, z in ipairs({ -31, 31 }) do
			buildBuilding(x + rng:NextInteger(-4, 4), z, true)
		end
	end
	for _, z in ipairs({ -160, -120, -80, 80, 120, 160 }) do
		for _, x in ipairs({ -31, 31 }) do
			buildBuilding(x, z + rng:NextInteger(-4, 4), false)
		end
	end
end

local function streetLamp(position, armDir)
	local poleBase = position + Vector3.new(0, 5.5, 0)
	makePart("LampPole", Vector3.new(0.4, 11, 0.4), Color3.fromRGB(45, 45, 52), Enum.Material.Metal, CFrame.new(poleBase))

	local yaw = math.atan2(-armDir.Z, armDir.X)
	local armCenter = position + Vector3.new(0, 10.8, 0) + armDir * 1.2
	makePart("LampArm", Vector3.new(2.4, 0.3, 0.3), Color3.fromRGB(45, 45, 52), Enum.Material.Metal, CFrame.new(armCenter) * CFrame.Angles(0, yaw, 0))

	local headPos = position + Vector3.new(0, 10.6, 0) + armDir * 2.3
	local head = makePart("LampHead", Vector3.new(1.4, 0.5, 1.4), Color3.fromRGB(255, 244, 214), Enum.Material.Neon, CFrame.new(headPos))

	local light = Instance.new("PointLight")
	light.Color = LAMP_WARM
	light.Brightness = 1.4
	light.Range = 34
	light.Parent = head
end

local function buildStreetLamps()
	local positions = { -150, -110, -60, 60, 110, 150 }
	for _, d in ipairs(positions) do
		streetLamp(Vector3.new(d, 0, 13.5), Vector3.new(0, 0, -1))
		streetLamp(Vector3.new(-d - 25, 0, -13.5), Vector3.new(0, 0, 1))
		streetLamp(Vector3.new(13.5, 0, d), Vector3.new(-1, 0, 0))
		streetLamp(Vector3.new(-13.5, 0, -d - 25), Vector3.new(1, 0, 0))
	end
end

local function buildPlaza()
	local plaza = Instance.new("Part")
	plaza.Name = "Plaza"
	plaza.Shape = Enum.PartType.Cylinder
	plaza.Size = Vector3.new(1.2, 92, 92)
	plaza.Color = MARBLE
	plaza.Material = Enum.Material.Marble
	plaza.Anchored = true
	plaza.CFrame = CFrame.new(0, 0.6, 0) * CFrame.Angles(0, 0, math.rad(90))
	plaza.Parent = workspace

	local carpet = Instance.new("Part")
	carpet.Name = "Carpet"
	carpet.Shape = Enum.PartType.Cylinder
	carpet.Size = Vector3.new(0.4, 26, 26)
	carpet.Color = CRIMSON
	carpet.Material = Enum.Material.Marble
	carpet.Anchored = true
	carpet.CFrame = CFrame.new(0, 1.2, 0) * CFrame.Angles(0, 0, math.rad(90))
	carpet.Parent = workspace

	for i = 0, 11 do
		local a = math.rad(i * 30)
		local pos = Vector3.new(math.cos(a) * 46, 1.8, math.sin(a) * 46)
		makePart("PlazaWall", Vector3.new(22, 2.2, 1.6), Color3.fromRGB(120, 55, 60), Enum.Material.Marble, CFrame.lookAt(pos, Vector3.new(0, 1.8, 0)))
	end

	makePart("ObeliskBase", Vector3.new(7, 1.6, 7), Color3.fromRGB(55, 50, 58), Enum.Material.Marble, CFrame.new(0, 2.2, 0))
	makePart("Obelisk", Vector3.new(2.6, 16, 2.6), Color3.fromRGB(38, 34, 44), Enum.Material.Marble, CFrame.new(0, 10.8, 0))
	local cap = makePart("ObeliskCap", Vector3.new(2.8, 0.8, 2.8), CRIMSON, Enum.Material.Neon, CFrame.new(0, 19.2, 0))

	local light = Instance.new("PointLight")
	light.Color = Color3.fromRGB(255, 80, 80)
	light.Brightness = 1.5
	light.Range = 30
	light.Parent = cap

	for i = 0, 5 do
		local a = math.rad(i * 60 + 30)
		local pos = Vector3.new(math.cos(a) * 36, 0, math.sin(a) * 36)
		makePart("PlazaPole", Vector3.new(0.35, 11, 0.35), Color3.fromRGB(45, 45, 52), Enum.Material.Metal, CFrame.new(pos + Vector3.new(0, 6.7, 0)))
		local head = makePart("PlazaLamp", Vector3.new(1.3, 0.5, 1.3), Color3.fromRGB(255, 244, 214), Enum.Material.Neon, CFrame.new(pos + Vector3.new(0, 12.6, 0)))

		local lampLight = Instance.new("PointLight")
		lampLight.Color = LAMP_WARM
		lampLight.Brightness = 1.2
		lampLight.Range = 32
		lampLight.Parent = head
	end

	local sign = makePart("CitySign", Vector3.new(26, 6, 1), Color3.fromRGB(24, 22, 30), Enum.Material.Metal, CFrame.new(0, 13, -52))
	local gui = Instance.new("SurfaceGui")
	gui.Face = Enum.NormalId.Front
	gui.CanvasSize = Vector2.new(800, 180)
	gui.Parent = sign

	local label = Instance.new("TextLabel")
	label.Size = UDim2.fromScale(1, 1)
	label.BackgroundTransparency = 1
	label.Font = Enum.Font.GothamBlack
	label.Text = "LIMBUS CITY"
	label.TextColor3 = Color3.fromRGB(255, 70, 70)
	label.TextScaled = true
	label.Parent = gui
end

local function buildSpawns()
	for i = 1, 4 do
		local a = math.rad(i * 90 + 45)
		local spawn = Instance.new("SpawnLocation")
		spawn.Size = Vector3.new(10, 1, 10)
		spawn.Anchored = true
		spawn.Neutral = true
		spawn.Duration = 0
		spawn.Color = Color3.fromRGB(95, 88, 98)
		spawn.Material = Enum.Material.Concrete
		spawn.CFrame = CFrame.new(math.cos(a) * 28, 2, math.sin(a) * 28)
		spawn.Parent = workspace
	end
end

local function cleanupOldMap()
	for _, name in ipairs({ "Arena", "CenterPlaza", "Dummies", "Ground", "CitySign", "Plaza" }) do
		local obj = workspace:FindFirstChild(name)
		if obj then
			obj:Destroy()
		end
	end

	for _, obj in ipairs(workspace:GetChildren()) do
		if obj:IsA("SpawnLocation") then
			obj:Destroy()
		elseif obj:IsA("Part") and (obj.Name == "Part" or obj.Name == "") then
			obj:Destroy()
		end
	end
end

buildLighting()
cleanupOldMap()

makePart("Ground", Vector3.new(400, 2, 400), Color3.fromRGB(70, 72, 76), Enum.Material.Concrete, CFrame.new(0, -1, 0))

local dummiesFolder = Instance.new("Folder")
dummiesFolder.Name = "Dummies"
dummiesFolder.Parent = workspace

buildRoads()
buildCityBlocks()
buildStreetLamps()
buildPlaza()
buildSpawns()

for i, angleDeg in ipairs({ 20, 90, 160, 250, 320 }) do
	local a = math.rad(angleDeg)
	makeDummy("Training Dummy " .. i, Vector3.new(math.cos(a) * 18, 2.6, math.sin(a) * 18))
end

print("[MapBuilder] LIMBUS CITY da dung xong! Neu ban thay dong nay trong Output thi map moi da chay.")
