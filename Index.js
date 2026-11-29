require("dotenv").config(); 
const { Client, GatewayIntentBits, EmbedBuilder, SlashCommandBuilder, REST, Routes } = require("discord.js");

const client = new Client({ 
intents: [GatewayIntentBits.Guilds] 
});

const portfolios = new Map();

const commands = [ 
new SlashCommandBuilder() 
.setName("stats") 
.setDescription("Dandy's World player statistics") 
.addSubcommand(sub => 
sub.setName("add") 
.setDescription("Create your portfolio") 
.addStringOption(option => 
option.setName("roblox_username").setDescription("Your Roblox username").setRequired(true)) 
.addIntegerOption(option => 
option.setName("level").setDescription("Your player level").setRequired(true)) 
.addIntegerOption(option => 
option.setName("floor").setDescription("Your highest floor").setRequired(true)) 
.addIntegerOption(option => 
option.setName("mc").setDescription("Machines completed").setRequired(true)) 
.addStringOption(option => 
option.setName("main_toon").setDescription("Your main Toon").setRequired(true)) 
) 
.addSubcommand(sub => 
sub.setName("view") 
.setDescription("View your portfolio")) 
.addSubcommand(sub => 
sub.setName("edit") 
.setDescription("Update your portfolio") 
.addIntegerOption(option => 
option.setName("floor").setDescription("Your new highest floor").setRequired(true)) 
.addIntegerOption(option => 
option.setName("mc").setDescription("Your new machines completed").setRequired(true)) 
) 
.addSubcommand(sub => 
sub.setName("leaderboard") 
.setDescription("See the highest floors")) 
.addSubcommand(sub => 
sub.setName("user") 
.setDescription("View another player's portfolio") 
.addUserOption(option => 
option.setName("player").setDescription("Choose a player").setRequired(true)) 
) 
].map(command => command.toJSON());

client.once("ready", async () => { 
console.log(Jamlight is online as ${client.user.tag}!);

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

try { 
await rest.put( 
Routes.applicationCommands(client.user.id), 
{ body: commands } 
); 
console.log("Slash commands registered!"); 
} catch (error) { 
console.error(error); 
} 
});

client.on("interactionCreate", async interaction => { 
if (!interaction.isChatInputCommand()) return; 
if (interaction.commandName ! "stats") return;

const sub = interaction.options.getSubcommand(); 
const id = interaction.user.id;

if (sub = "add") { 
if (portfolios.has(id)) { 
return interaction.reply({ content: "You already have a portfolio! Use /stats edit.", ephemeral: true }); 
}

portfolios.set(id, {
  username: interaction.options.getString("roblox_username"),
  level: interaction.options.getInteger("level"),
  floor: interaction.options.getInteger("floor"),
  mc: interaction.options.getInteger("mc"),
  toon: interaction.options.getString("main_toon")
});

return interaction.reply("Your Jamlight portfolio has been created! 💜");
}

if (sub = "view" || sub = "user") { 
const target = sub = "user" 
? interaction.options.getUser("player") 
: interaction.user;

const data = portfolios.get(target.id);

if (!data) {
  return interaction.reply({ content: "No portfolio found for this player.", ephemeral: true });
}

const embed = new EmbedBuilder()
  .setColor(0x9B59B6)
  .setTitle(`${target.username}'s Dandy's World Portfolio`)
  .addFields(
    { name: "Roblox Username", value: data.username, inline: true },
    { name: "Level", value: String(data.level), inline: true },
    { name: "Highest Floor", value: String(data.floor), inline: true },
    { name: "Machines Completed (MC)", value: String(data.mc), inline: true },
    { name: "Main Toon", value: data.toon, inline: true }
  );

return interaction.reply({ embeds: [embed] });
}

if (sub = "edit") { 
const data = portfolios.get(id);

if (!data) {
  return interaction.reply({ content: "Create your portfolio first with /stats add.", ephemeral: true });
}

data.floor = interaction.options.getInteger("floor");
data.mc = interaction.options.getInteger("mc");

return interaction.reply("Your portfolio has been updated! 💜");
}

if (sub === "leaderboard") { 
const sorted = [...portfolios.entries()] 
.sort((a, b) => b[1].floor - a[1].floor) 
.slice(0, 10);

if (!sorted.length) {
  return interaction.reply("No portfolios yet!");
}

const lines = sorted.map(([userId, data], index) =>
  `**${index + 1}.** <@${userId}> — Floor ${data.floor}`
);

const embed = new EmbedBuilder()
  .setColor(0x9B59B6)
  .setTitle("🏆 Jamlight Leaderboard")
  .setDescription(lines.join("\n"));

return interaction.reply({ embeds: [embed] });
} 
});

client.login(process.env.DISCORD_TOKEN);
