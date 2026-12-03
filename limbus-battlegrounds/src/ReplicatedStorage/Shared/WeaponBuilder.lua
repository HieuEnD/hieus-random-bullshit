local WeaponBuilder = {}

local STEEL = Color3.fromRGB(206, 210, 220)
local DARKSTEEL = Color3.fromRGB(88, 92, 104)
local GOLD = Color3.fromRGB(192, 156, 88)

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

	local grip = arm.CFrame * CFrame.new(0, -0.85, 0) * CFrame.Angles(math.rad(-50), 0, math.rad(8))

	local function place(part, offset, rotation)
		part.CFrame = grip * CFrame.new(offset.X, offset.Y, offset.Z) * (rotation or CFrame.new())
		table.insert(parts, part)
		return part
	end

	local function block(name, size, offset, rotation, partColor, material)
		return place(newPart("Part", name, size, partColor or STEEL, material), offset, rotation)
	end

	local function cyl(name, diameter, height, offset, rotation, partColor, material)
		local part = newPart("Part", name, Vector3.new(height, diameter, diameter), partColor or STEEL, material)
		return place(part, offset, rotation or CFrame.Angles(0, 0, math.rad(90)))
	end

	local function ball(name, diameter, offset, partColor, material)
		local part = newPart("Part", name, Vector3.new(diameter, diameter, diameter), partColor or STEEL, material)
		part.Shape = Enum.PartType.Ball
		return place(part, offset)
	end

	local function wedge(name, size, offset, rotation, partColor, material)
		return place(newPart("WedgePart", name, size, partColor or STEEL, material), offset, rotation)
	end

	local function taperedBlade(startOffset, bladeLength, segments, thickA, thickB, breadthA, breadthB, curveDeg)
		local segLength = bladeLength / segments
		local offset = startOffset
		local rotation = CFrame.new()
		local first, last
		for i = 1, segments do
			local t = (i - 1) / segments
			local thick = thickA + (thickB - thickA) * t
			local breadth = breadthA + (breadthB - breadthA) * t
			local part = block("Blade" .. i, Vector3.new(thick, segLength + 0.03, breadth), Vector3.new(0, offset + segLength / 2, 0), rotation)
			if i == 1 then
				first = part
			end
			last = part
			offset += segLength
			rotation = rotation * CFrame.Angles(0, 0, math.rad(curveDeg or 0))
		end
		bladeTip = last
		return {
			first = first,
			last = last,
			endOffset = offset,
			endRotation = rotation,
			thick = thickB,
			breadth = breadthB,
			length = bladeLength,
		}
	end

	local function bladeTipWedge(blade, tipLen)
		wedge("Tip", Vector3.new(blade.thick, blade.breadth, tipLen), Vector3.new(0, blade.endOffset + tipLen / 2, 0), blade.endRotation * CFrame.Angles(math.rad(90), 0, 0))
	end

	if shape == "Katana" then
		block("Grip", Vector3.new(0.28, 1.3, 0.28), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		for i = 0, 4 do
			local wrapColor = (i % 2 == 0) and handleColor or color
			cyl("Wrap" .. i, 0.38, 0.08, Vector3.new(0, -0.52 + i * 0.26, 0), CFrame.Angles(0, 0, math.rad(90)), wrapColor, Enum.Material.Fabric)
		end
		cyl("Tsuba", 1.05, 0.1, Vector3.new(0, 0.72, 0), CFrame.Angles(0, 0, math.rad(90)), GOLD)
		ball("Kashira", 0.32, Vector3.new(0, -0.72, 0), GOLD)
		local blade = taperedBlade(0.82, length - 1.5, 5, 0.15, 0.08, 0.5, 0.26, 2.5)
		bladeTipWedge(blade, 0.7)
	elseif shape == "Rapier" then
		block("Grip", Vector3.new(0.2, 1.2, 0.2), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		ball("Pommel", 0.38, Vector3.new(0, -0.78, 0), GOLD)
		cyl("BellBase", 0.45, 0.14, Vector3.new(0, 0.66, 0), CFrame.Angles(0, 0, math.rad(90)), GOLD)
		cyl("Bell", 0.95, 0.1, Vector3.new(0, 0.82, 0), CFrame.Angles(0, 0, math.rad(90)), GOLD)
		local blade = taperedBlade(0.9, length - 1.6, 6, 0.13, 0.04, 0.13, 0.04, 0)
		bladeTipWedge(blade, 0.6)
	elseif shape == "Lance" then
		local haftLen = length - 0.6
		local haft = block("Haft", Vector3.new(0.4, haftLen, 0.4), Vector3.new(0, haftLen / 2 - 1.3, 0), nil, handleColor, Enum.Material.Wood)
		bladeTip = haft
		local haftEnd = haftLen - 1.3
		cyl("Collar1", 0.52, 0.14, Vector3.new(0, haftEnd - 0.1, 0), CFrame.Angles(0, 0, math.rad(90)), DARKSTEEL)
		cyl("Collar2", 0.52, 0.14, Vector3.new(0, -1.6, 0), CFrame.Angles(0, 0, math.rad(90)), DARKSTEEL)
		wedge("Tip", Vector3.new(0.34, 0.52, 1.5), Vector3.new(0, haftEnd + 0.75, 0), CFrame.Angles(math.rad(90), 0, 0))
		ball("TipPoint", 0.26, Vector3.new(0, haftEnd + 1.55, 0), color)
		block("Fin1", Vector3.new(0.9, 0.08, 0.5), Vector3.new(0, haftEnd + 0.45, 0.3), nil, DARKSTEEL)
		block("Fin2", Vector3.new(0.9, 0.08, 0.5), Vector3.new(0, haftEnd + 0.45, -0.3), nil, DARKSTEEL)
	elseif shape == "Greatsword" then
		block("Grip", Vector3.new(0.36, 1.5, 0.36), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		for i = 0, 3 do
			cyl("GripRing" .. i, 0.42, 0.06, Vector3.new(0, -0.55 + i * 0.36, 0), CFrame.Angles(0, 0, math.rad(90)), DARKSTEEL)
		end
		ball("Pommel", 0.55, Vector3.new(0, -0.95, 0), GOLD)
		block("Guard", Vector3.new(1.9, 0.26, 0.5), Vector3.new(0, 0.88, 0), nil, DARKSTEEL)
		wedge("GuardTipL", Vector3.new(0.5, 0.22, 0.35), Vector3.new(-1.2, 0.88, 0), CFrame.Angles(0, math.rad(90), 0), DARKSTEEL)
		wedge("GuardTipR", Vector3.new(0.5, 0.22, 0.35), Vector3.new(1.2, 0.88, 0), CFrame.Angles(0, math.rad(-90), 0), DARKSTEEL)
		local bladeLen = length - 1.8
		local blade = taperedBlade(1.0, bladeLen, 5, 0.48, 0.26, 1.25, 0.55, 0)
		bladeTipWedge(blade, 0.9)
		block("Fuller", Vector3.new(0.5, bladeLen * 0.45, 0.12), Vector3.new(0, 1.0 + bladeLen * 0.28, 0), nil, color, Enum.Material.Neon)
	elseif shape == "Zweihander" then
		block("Grip", Vector3.new(0.38, 1.6, 0.38), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		ball("Pommel", 0.6, Vector3.new(0, -1.0, 0), GOLD)
		block("Guard", Vector3.new(2.3, 0.28, 0.55), Vector3.new(0, 0.92, 0), nil, DARKSTEEL)
		block("Ricasso1", Vector3.new(0.54, 0.5, 1.5), Vector3.new(0, 1.25, 0), nil, DARKSTEEL)
		block("Ricasso2", Vector3.new(0.54, 0.4, 1.5), Vector3.new(0, 1.7, 0), nil, DARKSTEEL)
		local bladeLen = length - 2.1
		local blade = taperedBlade(1.9, bladeLen, 5, 0.5, 0.3, 1.5, 0.6, 0)
		bladeTipWedge(blade, 1.0)
	elseif shape == "Jian" then
		block("Grip", Vector3.new(0.24, 1.1, 0.24), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		cyl("Guard", 0.9, 0.1, Vector3.new(0, 0.62, 0), CFrame.Angles(0, 0, math.rad(90)), GOLD)
		ball("Pommel", 0.34, Vector3.new(0, -0.68, 0), GOLD)
		local bladeLen = length - 1.3
		local blade = taperedBlade(0.68, bladeLen, 5, 0.12, 0.05, 0.6, 0.18, 0)
		bladeTipWedge(blade, 0.6)
		block("Ridge", Vector3.new(0.13, bladeLen * 0.85, 0.12), Vector3.new(0, 0.68 + bladeLen * 0.45, 0), nil, color)
		block("Tassel", Vector3.new(0.12, 0.7, 0.12), Vector3.new(0, -1.1, 0), nil, color, Enum.Material.Fabric)
	elseif shape == "Broadsword" then
		block("Grip", Vector3.new(0.3, 1.3, 0.3), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		ball("Pommel", 0.45, Vector3.new(0, -0.85, 0), GOLD)
		block("Guard", Vector3.new(1.4, 0.24, 0.45), Vector3.new(0, 0.8, 0), nil, DARKSTEEL)
		local blade = taperedBlade(0.95, length - 1.6, 5, 0.3, 0.16, 0.9, 0.4, 0)
		bladeTipWedge(blade, 0.8)
	elseif shape == "Harpoon" then
		local shaftLen = length - 0.8
		local shaft = block("Shaft", Vector3.new(0.28, shaftLen, 0.28), Vector3.new(0, shaftLen / 2 - 1.2, 0), nil, handleColor, Enum.Material.Wood)
		bladeTip = shaft
		local shaftEnd = shaftLen - 1.2
		for i = 0, 3 do
			cyl("Rope" .. i, 0.34, 0.12, Vector3.new(0, -0.6 + i * 0.5, 0), CFrame.Angles(0, 0, math.rad(90)), Color3.fromRGB(122, 92, 62), Enum.Material.Fabric)
		end
		cyl("Collar", 0.42, 0.16, Vector3.new(0, shaftEnd - 0.15, 0), CFrame.Angles(0, 0, math.rad(90)), DARKSTEEL)
		wedge("Tip", Vector3.new(0.28, 0.5, 1.5), Vector3.new(0, shaftEnd + 0.75, 0), CFrame.Angles(math.rad(90), 0, 0))
		wedge("BarbL", Vector3.new(0.18, 0.4, 0.8), Vector3.new(0.32, shaftEnd + 0.35, 0), CFrame.Angles(0, 0, math.rad(30)) * CFrame.Angles(math.rad(90), 0, 0))
		wedge("BarbR", Vector3.new(0.18, 0.4, 0.8), Vector3.new(-0.32, shaftEnd + 0.35, 0), CFrame.Angles(0, 0, math.rad(-30)) * CFrame.Angles(math.rad(90), 0, 0))
	elseif shape == "Axe" then
		local haftLen = length
		local haft = block("Haft", Vector3.new(0.32, haftLen, 0.32), Vector3.new(0, haftLen / 2 - 1.4, 0), nil, handleColor, Enum.Material.Wood)
		bladeTip = haft
		local headY = haftLen - 2.2
		cyl("Collar", 0.4, 0.14, Vector3.new(0, headY - 0.45, 0), CFrame.Angles(0, 0, math.rad(90)), DARKSTEEL)
		block("HeadSlab", Vector3.new(1.5, 0.28, 1.5), Vector3.new(0.75, headY + 0.4, 0))
		wedge("Edge", Vector3.new(1.5, 0.28, 0.9), Vector3.new(0.75, headY + 0.4, 0.95), CFrame.Angles(math.rad(90), 0, 0))
		wedge("BackSpike", Vector3.new(0.5, 0.28, 0.6), Vector3.new(0.75, headY + 0.4, -0.55), CFrame.Angles(0, 0, math.rad(180)) * CFrame.Angles(math.rad(90), 0, 0))
		wedge("TopSpike", Vector3.new(0.3, 0.5, 0.4), Vector3.new(0, headY + 1.35, 0), CFrame.Angles(math.rad(180), 0, 0))
	elseif shape == "Saber" then
		block("Grip", Vector3.new(0.26, 1.2, 0.26), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		cyl("Guard", 0.75, 0.1, Vector3.new(0, 0.68, 0), CFrame.Angles(0, 0, math.rad(90)), GOLD)
		ball("Pommel", 0.36, Vector3.new(0, -0.72, 0), GOLD)
		local blade = taperedBlade(0.75, length - 1.4, 6, 0.18, 0.08, 0.75, 0.3, 3)
		bladeTipWedge(blade, 0.6)
		block("Knuckle1", Vector3.new(0.08, 0.25, 0.35), Vector3.new(0, 0.45, 0.3), nil, GOLD)
		block("Knuckle2", Vector3.new(0.08, 0.25, 0.35), Vector3.new(0, 0.1, 0.42), nil, GOLD)
		block("Knuckle3", Vector3.new(0.08, 0.25, 0.35), Vector3.new(0, -0.25, 0.3), nil, GOLD)
	elseif shape == "Cleaver" then
		block("Grip", Vector3.new(0.3, 1.2, 0.3), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Wood)
		ball("Pommel", 0.4, Vector3.new(0, -0.75, 0), DARKSTEEL)
		local bladeLen = length - 1.2
		local slab = block("Blade", Vector3.new(0.18, bladeLen * 0.7, 1.4), Vector3.new(0, 0.65 + bladeLen * 0.35, 0))
		wedge("Edge", Vector3.new(0.18, 1.4, bladeLen * 0.3 + 0.5), Vector3.new(0, 0.65 + bladeLen * 0.7 + (bladeLen * 0.3 + 0.5) / 2 - 0.05, 0), CFrame.Angles(math.rad(90), 0, 0))
		for i = 0, 2 do
			ball("Rivet" .. i, 0.14, Vector3.new(0, 0.85 + i * 0.35, 0.55), DARKSTEEL)
		end
		bladeTip = slab
	else
		block("Grip", Vector3.new(0.3, 1.3, 0.3), Vector3.new(0, 0, 0), nil, handleColor, Enum.Material.Fabric)
		ball("Pommel", 0.45, Vector3.new(0, -0.85, 0), GOLD)
		block("Guard", Vector3.new(1.4, 0.24, 0.45), Vector3.new(0, 0.8, 0), nil, DARKSTEEL)
		local blade = taperedBlade(0.95, length - 1.6, 5, 0.3, 0.16, 0.9, 0.4, 0)
		bladeTipWedge(blade, 0.8)
	end

	for _, part in ipairs(parts) do
		part.Parent = model
	end

	for _, part in ipairs(parts) do
		if part ~= parts[1] then
			local weld = Instance.new("WeldConstraint")
			weld.Part0 = parts[1]
			weld.Part1 = part
			weld.Parent = model
		end
	end

	if bladeTip then
		local a0 = Instance.new("Attachment")
		a0.Position = Vector3.new(0, 0.6, 0)
		a0.Parent = parts[1]

		local a1 = Instance.new("Attachment")
		a1.Position = Vector3.new(0, bladeTip.Size.Y / 2, 0)
		a1.Parent = bladeTip

		local trail = Instance.new("Trail")
		trail.Attachment0 = a0
		trail.Attachment1 = a1
		trail.Color = ColorSequence.new(color)
		trail.Lifetime = 0.12
		trail.Transparency = NumberSequence.new(0.5, 1)
		trail.LightEmission = 0.4
		trail.Parent = bladeTip
	end

	model.Parent = character
	return model
end

return WeaponBuilder
