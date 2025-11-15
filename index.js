require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const {
  joinVoiceChannel,
  getVoiceConnection,
} = require('@discordjs/voice');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates, // importante para canales de voz
  ],
  partials: [Partials.Channel],
});

// IDs desde el .env
const GUILD_ID = process.env.GUILD_ID;
const VOICE_CHANNEL_ID = process.env.VOICE_CHANNEL_ID;

async function connectToVoiceChannel() {
  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    const channel = await guild.channels.fetch(VOICE_CHANNEL_ID);

    if (!channel || channel.type !== 2) { // 2 = GUILD_VOICE
      console.log('El canal de voz no es válido.');
      return;
    }

    // Si ya hay una conexión, no volver a crearla
    const existingConnection = getVoiceConnection(guild.id);
    if (existingConnection) {
      console.log('Ya estoy conectado al canal de voz.');
      return;
    }

    joinVoiceChannel({
      channelId: channel.id,
      guildId: guild.id,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: false,
      selfMute: false,
    });

    console.log(`Conectado al canal de voz: ${channel.name}`);
  } catch (error) {
    console.error('Error al conectarse al canal de voz:', error);
  }
}

client.once('ready', async () => {
  console.log(`Conectado como ${client.user.tag}`);
  await connectToVoiceChannel();
});

// Si el bot es expulsado del canal o se cae la conexión, intentar reconectar
client.on('voiceStateUpdate', (oldState, newState) => {
  // oldState.member.user.id === client.user.id → estado del propio bot
  if (oldState.member && oldState.member.user.id === client.user.id) {
    const connection = getVoiceConnection(oldState.guild.id);

    // Si ya no está en ningún canal de voz
    if (!newState.channelId && connection) {
      console.log('Me sacaron del canal, intentando reconectar...');
      connectToVoiceChannel();
    }
  }
});

// Iniciar sesión
client.login(process.env.DISCORD_TOKEN);
