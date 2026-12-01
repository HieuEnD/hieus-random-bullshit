local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Remotes = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Remotes"))

local skillKeys = {
	[Enum.KeyCode.One] = 1,
	[Enum.KeyCode.Two] = 2,
	[Enum.KeyCode.Three] = 3,
	[Enum.KeyCode.Four] = 4,
}

UserInputService.InputBegan:Connect(function(input, gameProcessed)
	if gameProcessed then
		return
	end

	if input.UserInputType == Enum.UserInputType.MouseButton1 then
		Remotes.Action:FireServer("Attack")
		return
	end

	local skillIndex = skillKeys[input.KeyCode]
	if skillIndex then
		Remotes.Action:FireServer("Skill", skillIndex)
	elseif input.KeyCode == Enum.KeyCode.Q then
		Remotes.Action:FireServer("Dash")
	elseif input.KeyCode == Enum.KeyCode.F then
		Remotes.Action:FireServer("Block", true)
	end
end)

UserInputService.InputEnded:Connect(function(input)
	if input.KeyCode == Enum.KeyCode.F then
		Remotes.Action:FireServer("Block", false)
	end
end)

local player = Players.LocalPlayer
player.CharacterAdded:Connect(function(character)
	character:WaitForChild("Humanoid", 10)
end)
