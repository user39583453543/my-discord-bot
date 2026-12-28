require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  commands.push(command.data.toJSON());
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

const GUILD_IDS = [
  '1541752518751559763',
  '1362098140328493246',
];

// Each server is deployed on its own, so one failing can't block the others.
(async () => {
  console.log(`Deploying ${commands.length} commands to ${GUILD_IDS.length} guilds...`);
  let failed = 0;
  for (const guildId of GUILD_IDS) {
    try {
      const result = await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, guildId), { body: commands });
      console.log(`✅ Deployed ${result.length} commands to guild ${guildId}`);
    } catch (error) {
      failed++;
      console.error(`❌ Failed for guild ${guildId}: ${error.message}`);
    }
  }
  console.log(failed ? `Finished with ${failed} failed guild(s), see above.` : 'All done! Commands are live.');
})();
