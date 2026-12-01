local SinnerData = {
	["Yi Sang"] = {
		Color = Color3.fromRGB(110, 200, 255),
		Weapon = {
			Name = "Crow Blade",
			Shape = "Katana",
			Color = Color3.fromRGB(140, 220, 255),
			Handle = Color3.fromRGB(60, 60, 70),
			Length = 5,
			Width = 0.9,
		},
		Skills = {
			{ Name = "Wingbeat Slash", Type = "Cone", Damage = 14, Range = 9, Cooldown = 5, Knockback = 30 },
			{ Name = "Soaring Step", Type = "Lunge", Damage = 18, Range = 16, Cooldown = 8, Knockback = 25 },
			{ Name = "Feather Storm", Type = "AoE", Damage = 12, Radius = 14, Cooldown = 10, Knockback = 40 },
			{ Name = "Poet's Stance", Type = "Buff", Duration = 6, Cooldown = 18, Speed = 32, Boost = 1.5 },
		},
	},
	["Faust"] = {
		Color = Color3.fromRGB(255, 230, 120),
		Weapon = {
			Name = "Gretchen Rapier",
			Shape = "Rapier",
			Color = Color3.fromRGB(255, 240, 150),
			Handle = Color3.fromRGB(120, 100, 40),
			Length = 5.5,
			Width = 0.55,
		},
		M1Range = 7.5,
		Skills = {
			{ Name = "Rapier Thrust", Type = "Cone", Damage = 13, Range = 9, Cooldown = 4.5, Knockback = 15 },
			{ Name = "Gretchen Bolt", Type = "Projectile", Damage = 16, Speed = 95, Cooldown = 6, Knockback = 25 },
			{ Name = "Electro Bind", Type = "AoE", Damage = 13, Radius = 12, Cooldown = 9, Knockback = 35 },
			{ Name = "Overclock", Type = "Buff", Duration = 5, Cooldown = 16, Speed = 34, Boost = 1.4 },
		},
	},
	["Don Quixote"] = {
		Color = Color3.fromRGB(255, 150, 60),
		Weapon = {
			Name = "Windmill Lance",
			Shape = "Lance",
			Color = Color3.fromRGB(255, 170, 90),
			Handle = Color3.fromRGB(110, 60, 30),
			Length = 7,
			Width = 0.7,
		},
		M1Range = 8.5,
		Skills = {
			{ Name = "Windmill Sweep", Type = "Cone", Damage = 15, Range = 10, Cooldown = 5, Knockback = 35 },
			{ Name = "Lance Charge", Type = "Lunge", Damage = 20, Range = 22, Cooldown = 9, Knockback = 45 },
			{ Name = "Dream Wave", Type = "Projectile", Damage = 15, Speed = 90, Cooldown = 7, Knockback = 30 },
			{ Name = "Valiant Stance", Type = "Buff", Duration = 5, Cooldown = 16, Speed = 36, Boost = 1.3 },
		},
	},
	["Ryoshu"] = {
		Color = Color3.fromRGB(220, 60, 60),
		Weapon = {
			Name = "Kurokumo Katana",
			Shape = "Katana",
			Color = Color3.fromRGB(255, 90, 90),
			Handle = Color3.fromRGB(40, 30, 35),
			Length = 5.5,
			Width = 0.6,
		},
		M1Range = 7.5,
		Skills = {
			{ Name = "Iai Slash", Type = "Cone", Damage = 16, Range = 9, Cooldown = 5, Knockback = 25 },
			{ Name = "Crimson Wave", Type = "Projectile", Damage = 14, Speed = 100, Cooldown = 7, Knockback = 20 },
			{ Name = "Blade Dance", Type = "AoE", Damage = 14, Radius = 12, Cooldown = 10, Knockback = 40 },
			{ Name = "Ash Step", Type = "Lunge", Damage = 17, Range = 16, Cooldown = 8, Knockback = 30 },
		},
	},
	["Meursault"] = {
		Color = Color3.fromRGB(180, 180, 200),
		Weapon = {
			Name = "Executioner Greatsword",
			Shape = "Greatsword",
			Color = Color3.fromRGB(210, 210, 230),
			Handle = Color3.fromRGB(50, 50, 60),
			Length = 7,
			Width = 1.4,
		},
		M1Range = 9,
		Skills = {
			{ Name = "Heavy Cleave", Type = "Cone", Damage = 18, Range = 9, Cooldown = 6, Knockback = 50 },
			{ Name = "Execution Lunge", Type = "Lunge", Damage = 22, Range = 14, Cooldown = 9, Knockback = 40 },
			{ Name = "Earthbreaker", Type = "AoE", Damage = 16, Radius = 12, Cooldown = 10, Knockback = 55 },
			{ Name = "Iron Stance", Type = "Buff", Duration = 6, Cooldown = 20, Speed = 18, Boost = 1.2 },
		},
	},
	["Hong Lu"] = {
		Color = Color3.fromRGB(120, 230, 160),
		Weapon = {
			Name = "Jade Sword",
			Shape = "Jian",
			Color = Color3.fromRGB(150, 255, 190),
			Handle = Color3.fromRGB(180, 160, 90),
			Length = 5,
			Width = 0.8,
		},
		Skills = {
			{ Name = "Jade Slash", Type = "Cone", Damage = 14, Range = 9, Cooldown = 5, Knockback = 25 },
			{ Name = "Silk Step", Type = "Lunge", Damage = 16, Range = 18, Cooldown = 7, Knockback = 20 },
			{ Name = "Golden Wave", Type = "Projectile", Damage = 13, Speed = 95, Cooldown = 6, Knockback = 20 },
			{ Name = "Jade Guard", Type = "Buff", Duration = 6, Cooldown = 17, Speed = 28, Boost = 1.35 },
		},
	},
	["Heathcliff"] = {
		Color = Color3.fromRGB(200, 80, 100),
		Weapon = {
			Name = "Wuthering Blade",
			Shape = "Broadsword",
			Color = Color3.fromRGB(255, 110, 130),
			Handle = Color3.fromRGB(45, 35, 40),
			Length = 6,
			Width = 1.1,
		},
		M1Range = 8,
		Skills = {
			{ Name = "Rage Cleave", Type = "Cone", Damage = 17, Range = 8, Cooldown = 5, Knockback = 45 },
			{ Name = "Berserk Rush", Type = "Lunge", Damage = 21, Range = 18, Cooldown = 9, Knockback = 40 },
			{ Name = "Wild Spin", Type = "AoE", Damage = 15, Radius = 12, Cooldown = 10, Knockback = 50 },
			{ Name = "Fury Stance", Type = "Buff", Duration = 5, Cooldown = 18, Speed = 30, Boost = 1.6 },
		},
	},
	["Ishmael"] = {
		Color = Color3.fromRGB(90, 140, 220),
		Weapon = {
			Name = "Harpoon Saber",
			Shape = "Harpoon",
			Color = Color3.fromRGB(120, 170, 255),
			Handle = Color3.fromRGB(50, 55, 75),
			Length = 5.5,
			Width = 0.8,
		},
		M1Range = 7.5,
		Skills = {
			{ Name = "Harpoon Throw", Type = "Projectile", Damage = 17, Speed = 100, Cooldown = 6, Knockback = 35 },
			{ Name = "Tide Slash", Type = "Cone", Damage = 15, Range = 9, Cooldown = 5, Knockback = 30 },
			{ Name = "Tidal Sweep", Type = "AoE", Damage = 13, Radius = 12, Cooldown = 9, Knockback = 40 },
			{ Name = "Captain's Stance", Type = "Buff", Duration = 6, Cooldown = 17, Speed = 32, Boost = 1.4 },
		},
	},
	["Rodion"] = {
		Color = Color3.fromRGB(230, 110, 140),
		Weapon = {
			Name = "Greed Axe",
			Shape = "Axe",
			Color = Color3.fromRGB(255, 130, 160),
			Handle = Color3.fromRGB(70, 40, 45),
			Length = 6,
			Width = 1.3,
		},
		M1Range = 8,
		Skills = {
			{ Name = "Axe Cleave", Type = "Cone", Damage = 16, Range = 8, Cooldown = 5, Knockback = 40 },
			{ Name = "Winter Chop", Type = "Lunge", Damage = 19, Range = 15, Cooldown = 8, Knockback = 35 },
			{ Name = "Red Riot", Type = "AoE", Damage = 14, Radius = 13, Cooldown = 10, Knockback = 45 },
			{ Name = "Greed Stance", Type = "Buff", Duration = 5, Cooldown = 16, Speed = 33, Boost = 1.5 },
		},
	},
	["Sinclair"] = {
		Color = Color3.fromRGB(170, 150, 230),
		Weapon = {
			Name = "Tremor Zweihander",
			Shape = "Zweihander",
			Color = Color3.fromRGB(195, 175, 255),
			Handle = Color3.fromRGB(55, 45, 80),
			Length = 6.5,
			Width = 1.2,
		},
		M1Range = 8.5,
		Skills = {
			{ Name = "Tremor Slash", Type = "Cone", Damage = 16, Range = 8, Cooldown = 5, Knockback = 45 },
			{ Name = "Rupture Wave", Type = "Projectile", Damage = 15, Speed = 90, Cooldown = 7, Knockback = 30 },
			{ Name = "Hammer Fall", Type = "AoE", Damage = 15, Radius = 12, Cooldown = 9, Knockback = 40 },
			{ Name = "Steadfast Stance", Type = "Buff", Duration = 6, Cooldown = 18, Speed = 20, Boost = 1.3 },
		},
	},
	["Outis"] = {
		Color = Color3.fromRGB(140, 190, 110),
		Weapon = {
			Name = "Odyssey Saber",
			Shape = "Saber",
			Color = Color3.fromRGB(170, 220, 140),
			Handle = Color3.fromRGB(60, 70, 50),
			Length = 5.5,
			Width = 0.7,
		},
		M1Range = 7.5,
		Skills = {
			{ Name = "Saber Thrust", Type = "Cone", Damage = 15, Range = 10, Cooldown = 5, Knockback = 30 },
			{ Name = "Tactical Wave", Type = "Projectile", Damage = 15, Speed = 105, Cooldown = 6, Knockback = 25 },
			{ Name = "Vet Charge", Type = "Lunge", Damage = 18, Range = 20, Cooldown = 9, Knockback = 35 },
			{ Name = "War Stance", Type = "Buff", Duration = 6, Cooldown = 18, Speed = 31, Boost = 1.4 },
		},
	},
	["Gregor"] = {
		Color = Color3.fromRGB(200, 170, 90),
		Weapon = {
			Name = "Roach Saber",
			Shape = "Cleaver",
			Color = Color3.fromRGB(230, 195, 120),
			Handle = Color3.fromRGB(80, 65, 40),
			Length = 5.5,
			Width = 0.9,
		},
		Skills = {
			{ Name = "Infested Slash", Type = "Cone", Damage = 15, Range = 9, Cooldown = 5, Knockback = 30 },
			{ Name = "Bug Wave", Type = "Projectile", Damage = 14, Speed = 85, Cooldown = 6, Knockback = 20 },
			{ Name = "Metamorph Rush", Type = "Lunge", Damage = 18, Range = 17, Cooldown = 8, Knockback = 35 },
			{ Name = "Shell Stance", Type = "Buff", Duration = 6, Cooldown = 19, Speed = 22, Boost = 1.3 },
		},
	},
}

local defaultOrder = {
	"Yi Sang", "Faust", "Don Quixote", "Ryoshu",
	"Meursault", "Hong Lu", "Heathcliff", "Ishmael",
	"Rodion", "Sinclair", "Outis", "Gregor",
}

function SinnerData.order()
	return table.clone(defaultOrder)
end

function SinnerData.get(name)
	return SinnerData[name]
end

return SinnerData
