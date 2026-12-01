local WeaponBuilder = {}

local function newPart(className, name, size, color, material)
	local part = Instance.new(className)
	part.Name = name
	part.Size = size
	part.Color = color
	part.Material = material or Enum.Material.Metal
	part.CanCollide = false
	part.Massless = true
	return part
end

function WeaponBuilder.build(character, weapon)
	local arm = character:FindFirstChild("RightHand") or character:FindFirstChild("Right Arm")
	if not arm then
		return nil
	end

	local old = character:FindFirstChild("Weapon")
	if old then
		old:Destroy()
	end

	local shape = weapon.Shape or "Sword"
	local length = weapon.Length or 5
	local color = weapon.Color
	local handleColor = weapon.Handle

	local model = Instance.new("Model")
	model.Name = "Weapon"

	local parts = {}
	local bladeTip = nil

	local grip = arm.CFrame * CFrame.new(0, -0.9, 0) * CFrame.Angles(math.rad(-90), 0, 0)

	local function place(part, offset, rotation)
		part.CFrame = grip * CFrame.new(offset.X, offset.Y, offset.Z) * (rotation or CFrame.new())
		table.insert(parts, part)
		return part
	end

	local handle = newPart("Part", "Handle", Vector3.new(0.35, 1.4, 0.35), handleColor, Enum.Material.Wood)
	place(handle, Vector3.new(0, 0, 0))

	local function cylinder(name, height, diameter, offsetY, partColor)
		local part = newPart("Part", name, Vector3.new(height, diameter, diameter), partColor or color)
		return place(part, Vector3.new(0, offsetY, 0), CFrame.Angles(0, 0, math.rad(90)))
	end

	local function wedge(name, size, offset, partColor, rotation)
		local part = newPart("WedgePart", name, size, partColor or color)
		return place(part, offset, rotation or CFrame.Angles(math.rad(90), 0, 0))
	end

	local function ball(name, diameter, offset, partColor)
		local part = newPart("Part", name, Vector3.new(diameter, diameter, diameter), partColor or color)
		part.Shape = Enum.PartType.Ball
		return place(part, offset)
	end

	local function guardBar(xLen, yLen, zLen, offsetY)
		return place(newPart("Part", "Guard", Vector3.new(xLen, yLen, zLen), handleColor), Vector3.new(0, offsetY, 0))
	end

	local function pommel()
		return ball("Pommel", 0.5, Vector3.new(0, -0.9, 0), handleColor)
	end

	local function straightBlade(bladeStart, bladeLength, thickness, breadth)
		local blade = newPart("Part", "Blade", Vector3.new(thickness, bladeLength, breadth), color)
		place(blade, Vector3.new(0, bladeStart + bladeLength / 2, 0))
		local tipLen = math.min(1, bladeLength * 0.25)
		wedge("Tip", Vector3.new(thickness, breadth, tipLen), Vector3.new(0, bladeStart + bladeLength + tipLen / 2, 0))
		bladeTip = blade
		return blade
	end

	local function curvedBlade(bladeStart, bladeLength, thickness, breadth, curveDegrees)
		local segments = 4
		local segLength = bladeLength / segments
		local offset = bladeStart
		local rotation = CFrame.new()
		local first, last
		for i = 1, segments do
			local part = newPart("Part", "Blade" .. i, Vector3.new(thickness, segLength + 0.02, breadth), color)
			place(part, Vector3.new(0, offset + segLength / 2, 0), rotation)
			if i == 1 then
				first = part
			end
			last = part
			offset += segLength
			rotation = rotation * CFrame.Angles(0, 0, math.rad(curveDegrees))
		end
		bladeTip = last
		return first
	end

	local bladeLength = length - 1.6

	if shape == "Katana" then
		place(newPart("Part", "Wrap1", Vector3.new(0.4, 0.5, 0.4), handleColor, Enum.Material.Fabric), Vector3.new(0, -0.3, 0))
		place(newPart("Part", "Wrap2", Vector3.new(0.4, 0.5, 0.4), color, Enum.Material.Fabric), Vector3.new(0, 0.25, 0))
		cylinder("Tsuba", 0.12, 1.0, 0.7, handleColor)
		curvedBlade(0.8, bladeLength, 0.18, 0.55, 2.5)
		pommel()
	elseif shape == "Rapier" then
		cylinder("Bell", 0.15, 0.95, 0.72, color)
		straightBlade(0.8, bladeLength, 0.12, 0.12)
		pommel()
	elseif shape == "Lance" then
		local haftEnd = length - 1.4
		local haft = newPart("Part", "Haft", Vector3.new(0.45, length, 0.45), handleColor, Enum.Material.Wood)
		place(haft, Vector3.new(0, haftEnd / 2, 0))
		bladeTip = haft
		cylinder("Collar", 0.18, 0.65, haftEnd - 0.15, color)
		wedge("Tip", Vector3.new(0.35, 0.5, 1.5), Vector3.new(0, haftEnd + 0.75, 0))
		ball("TipBall", 0.3, Vector3.new(0, haftEnd + 1.55, 0))
		cylinder("Butt", 0.2, 0.7, -1.8, handleColor)
	elseif shape == "Greatsword" then
		guardBar(2.0, 0.28, 0.5, 0.75)
		straightBlade(0.9, bladeLength, 0.45, 1.3)
		local fuller = newPart("Part", "Fuller", Vector3.new(0.48, bladeLength - 1.4, 0.3), color)
		fuller.Material = Enum.Material.Neon
		place(fuller, Vector3.new(0, 0.9 + bladeLength / 2, 0))
		pommel()
	elseif shape == "Zweihander" then
		guardBar(2.4, 0.3, 0.55, 0.75)
		straightBlade(0.9, bladeLength, 0.5, 1.5)
		local ricasso1 = newPart("Part", "Ricasso1", Vector3.new(0.55, 0.3, 1.55), handleColor)
		place(ricasso1, Vector3.new(0, 1.3, 0))
		local ricasso2 = newPart("Part", "Ricasso2", Vector3.new(0.55, 0.3, 1.55), handleColor)
		place(ricasso2, Vector3.new(0, 1.7, 0))
		ball("Pommel", 0.6, Vector3.new(0, -0.9, 0), handleColor)
	elseif shape == "Jian" then
		cylinder("Guard", 0.12, 0.85, 0.72, handleColor)
		straightBlade(0.8, bladeLength, 0.15, 0.7)
		local tassel = newPart("Part", "Tassel", Vector3.new(0.15, 0.7, 0.15), color, Enum.Material.Fabric)
		place(tassel, Vector3.new(0, -1.2, 0))
		pommel()
	elseif shape == "Broadsword" then
		guardBar(1.5, 0.3, 0.5, 0.75)
		straightBlade(0.9, bladeLength, 0.35, 1.0)
		pommel()
	elseif shape == "Harpoon" then
		local shaftEnd = length - 1.4
		local shaft = newPart("Part", "Shaft", Vector3.new(0.3, length, 0.3), handleColor, Enum.Material.Wood)
		place(shaft, Vector3.new(0, shaftEnd / 2, 0))
		bladeTip = shaft
		wedge("Tip", Vector3.new(0.3, 0.5, 1.4), Vector3.new(0, shaftEnd + 0.7, 0))
		wedge("Barb1", Vector3.new(0.2, 0.45, 0.7), Vector3.new(0.3, shaftEnd + 0.2, 0), color,
			CFrame.Angles(0, 0, math.rad(140)) * CFrame.Angles(math.rad(90), 0, 0))
		wedge("Barb2", Vector3.new(0.2, 0.45, 0.7), Vector3.new(-0.3, shaftEnd + 0.2, 0), color,
			CFrame.Angles(0, 0, math.rad(-140)) * CFrame.Angles(math.rad(90), 0, 0))
		cylinder("Butt", 0.2, 0.6, -1.8, handleColor)
	elseif shape == "Axe" then
		local haft = newPart("Part", "Haft", Vector3.new(0.35, length, 0.35), handleColor, Enum.Material.Wood)
		place(haft, Vector3.new(0, length / 2 - 1.2, 0))
		bladeTip = haft
		local headY = length - 2.0
		place(newPart("Part", "AxeHead", Vector3.new(1.1, 1.6, 0.3), color), Vector3.new(0.5, headY + 0.5, 0))
		wedge("AxeEdge", Vector3.new(1.1, 1.6, 0.8), Vector3.new(0.5, headY + 0.5, 0))
		wedge("BackSpike", Vector3.new(0.6, 0.8, 0.6), Vector3.new(-0.25, headY + 0.5, 0), color,
			CFrame.Angles(0, 0, math.rad(180)) * CFrame.Angles(math.rad(90), 0, 0))
	elseif shape == "Saber" then
		guardBar(1.0, 0.25, 0.45, 0.7)
		curvedBlade(0.8, bladeLength, 0.2, 0.8, 3.5)
		pommel()
	elseif shape == "Cleaver" then
		local bladeLengthC = bladeLength - 0.5
		local blade = newPart("Part", "Blade", Vector3.new(0.2, bladeLengthC, 1.5), color)
		place(blade, Vector3.new(0, 0.7 + bladeLengthC / 2, 0))
		wedge("Tip", Vector3.new(0.2, 1.5, 0.9), Vector3.new(0, 0.7 + bladeLengthC + 0.45, 0))
		bladeTip = blade
		pommel()
	else
		guardBar(1.5, 0.3, 0.5, 0.75)
		straightBlade(0.9, bladeLength, 0.35, 1.0)
		pommel()
	end

	for _, part in ipairs(parts) do
		part.Parent = model
	end

	for _, part in ipairs(parts) do
		if part ~= handle then
			local weld = Instance.new("WeldConstraint")
			weld.Part0 = handle
			weld.Part1 = part
			weld.Parent = model
		end
	end

	if bladeTip then
		local a0 = Instance.new("Attachment")
		a0.Position = Vector3.new(0, 0.6, 0)
		a0.Parent = handle

		local a1 = Instance.new("Attachment")
		a1.Position = Vector3.new(0, bladeTip.Size.Y / 2, 0)
		a1.Parent = bladeTip

		local trail = Instance.new("Trail")
		trail.Attachment0 = a0
		trail.Attachment1 = a1
		trail.Color = ColorSequence.new(color)
		trail.Lifetime = 0.15
		trail.Transparency = NumberSequence.new(0.4, 1)
		trail.LightEmission = 0.8
		trail.Parent = bladeTip
	end

	model.Parent = character
	return model
end

return WeaponBuilder
