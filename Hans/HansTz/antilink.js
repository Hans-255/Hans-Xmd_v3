// ============================================================
// Import required modules
// ============================================================
import { serialize } from "../../lib/Serializer.js";
import config from "../../config.js";

// ============================================================
// Settings storage (per group)
// ============================================================
const antilinkSettings = {};

// ============================================================
// Main Antilink Handler
// ============================================================
export const handleAntilink = async (
  message,           // The message object
  client,            // WhatsApp client
  command,           // Command string (unused)
  isAdmin,           // Boolean: is sender admin?
  isBotAdmin,        // Boolean: is bot admin?
  isOwner            // Boolean: is sender owner?
) => {
  // ----------------------------------------------------------
  // Context info for forwarded messages (to avoid detection)
  // ----------------------------------------------------------
  const contextInfo = {
    contextInfo: {
      forwardingScore: 5,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterName: "HansTz - Hans-Xmd",
        newsletterJid: "120363421513037430@newsletter",
      },
    },
  };

  // ----------------------------------------------------------
  // Detect command prefix (/, !, #, ., etc.)
  // ----------------------------------------------------------
  const prefixRegex = /^[\\/!#.]/;
  const hasPrefix = (text) => prefixRegex.test(text);
  const prefixMatch = hasPrefix(message.body)
    ? message.body.match(prefixRegex)
    : null;
  const prefix = prefixMatch ? prefixMatch[0] : "/";

  // Extract the command (the word after the prefix)
  const commandText = message.body.startsWith(prefix)
    ? message.body.slice(prefix.length).split(" ")[0].toLowerCase()
    : "";

  // ----------------------------------------------------------
  // Initialize settings for this group if not exists
  // ----------------------------------------------------------
  if (!antilinkSettings[message.from]) {
    antilinkSettings[message.from] = {
      antilink: false,     // Is antilink enabled?
      action: null,        // What action to take: 'delete', 'warn', or 'kick'
      warnings: {},        // Track warnings per user: { userId: count }
    };
  }

  // ----------------------------------------------------------
  // Handle ANTILINK COMMANDS (only admins can run these)
  // ----------------------------------------------------------
  if (commandText === "antilink") {
    // --- Check if it's a group ---
    if (!message.isGroup) {
      return await client.sendMessage(message.from, {
        text: "⚠️ Antilink is a group-only feature!",
        ...contextInfo,
      });
    }

    // --- Check if sender is admin ---
    if (!isAdmin) {
      return await client.sendMessage(message.from, {
        text: "❌ Only admins can use antilink settings!",
        ...contextInfo,
      });
    }

    // --- Check if bot is admin ---
    if (!isBotAdmin) {
      return await client.sendMessage(message.from, {
        text: "⚠️ I need admin permissions to work!",
        ...contextInfo,
      });
    }

    // --- Get the full command arguments ---
    const args = message.body
      .slice(prefix.length + commandText.length)
      .trim()
      .split(/\s+/);
    const subCommand = args[0] ? args[0].toLowerCase() : "";

    // --- SUB-COMMAND: "on" ---
    if (subCommand === "on") {
      antilinkSettings[message.from].antilink = true;
      antilinkSettings[message.from].action = null;
      return await client.sendMessage(message.from, {
        text:
          `━━━━✅ *Hans Xmd AntiLink Activated* ✅━━━━\n` +
          `> 🚫 ${prefix}antilink off\n` +
          `> 🚫 ${prefix}antilink action delete | warn | kick 📌\n` +
          `> 🚫 ${prefix}antilink action kick 📌for kick user\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
        ...contextInfo,
      });
    }

    // --- SUB-COMMAND: "off" ---
    if (subCommand === "off") {
      antilinkSettings[message.from].antilink = false;
      antilinkSettings[message.from].action = null;
      antilinkSettings[message.from].warnings = {};
      return await client.sendMessage(message.from, {
        text: `━━━━❌ *Hans Xmd Antilink Deactivated* ❌━━━━`,
        ...contextInfo,
      });
    }

    // --- SUB-COMMAND: "action" ---
    if (subCommand === "action") {
      // Check if antilink is currently ON
      if (!antilinkSettings[message.from].antilink) {
        return await client.sendMessage(message.from, {
          text: `⚠️ Antilink is OFF. Please turn it on using:\n> ${prefix}antilink on`,
          ...contextInfo,
        });
      }

      const action = args[1] ? args[1].toLowerCase() : "";
      const validActions = ["delete", "warn", "kick"];

      if (validActions.includes(action)) {
        antilinkSettings[message.from].action = action;
        return await client.sendMessage(message.from, {
          text: `✅ *Antilink action set to ${action.toUpperCase()}* ✅\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          ...contextInfo,
        });
      } else {
        return await client.sendMessage(message.from, {
          text: `⚡ *Invalid Action!*\n` +
                `> 🚫 ${prefix}antilink action delete | warn | kick\n` +
                `> 🚫 ${prefix}antilink action delete 📌only for delete\n` +
                `> 🚫 ${prefix}antilink action warn 📌for warning 4 to kick\n` +
                `> 🚫 ${prefix}antilink action kick ⚡\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          ...contextInfo,
        });
      }
    }

    // --- No valid sub-command: show help ---
    return await client.sendMessage(message.from, {
      text: `📌 *Hans Xmd Antilink Usage:*\n` +
            `> ${prefix}antilink on ⚠️\n` +
            `> ${prefix}antilink off ⚠️\n` +
            `> ${prefix}antilink action delete | warn | kick ⚠️\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      ...contextInfo,
    });
  }

  // ----------------------------------------------------------
  // DETECT LINKS in messages (only if antilink is ON)
  // ----------------------------------------------------------
  if (
    antilinkSettings[message.from]?.antilink &&
    message.body &&
    message.body.match(/https?:\/\/[^\s]+/)
  ) {
    // --- Ignore if not a group ---
    if (!message.isGroup) return;

    // --- Ignore if it's the group's own invite link ---
    const groupInviteCode = `https://chat.whatsapp.com/` + 
      await client.groupInviteCode(message.from);
    const inviteRegex = new RegExp(groupInviteCode, "i");
    const isOwnGroupLink = inviteRegex.test(message.body);
    if (isOwnGroupLink) {
      return await client.sendMessage(message.from, {
        text: `✅ *Own Group Link Detected, Safe!* ✅`,
        ...contextInfo,
      });
    }

    // --- Ignore messages from admins or owner ---
    if (isAdmin || isOwner) {
      return await client.sendMessage(message.from, {
        text: `✅ *Admin Message, Ignored!* ✅`,
        ...contextInfo,
      });
    }

    // --- Get the configured action ---
    const action = antilinkSettings[message.from].action;

    // --- If no action set, show warning ---
    if (!action) {
      return await client.sendMessage(message.from, {
        text: `⚠️ No action set! Use:\n` +
              `> ${prefix}antilink action delete | warn | kick\n` +
              `> ${prefix}antilink action warn 📌for warning 4 to kick\n` +
              `> ${prefix}antilink action kick ⚡`,
        ...contextInfo,
      });
    }

    // --- DELETE the message ---
    await client.sendMessage(message.from, {
      delete: message.key,
    });

    // --- ACTION: "delete" ---
    if (action === "delete") {
      return await client.sendMessage(message.from, {
        text: `🚫 *Link detected and deleted!*\n` +
              `> @${message.sender.split("@")[0]} Links are not allowed! ⚠️`,
        mentions: [message.sender],
        ...contextInfo,
      });
    }

    // --- ACTION: "warn" ---
    if (action === "warn") {
      // Initialize warning count for this user
      if (!antilinkSettings[message.from].warnings[message.sender]) {
        antilinkSettings[message.from].warnings[message.sender] = 0;
      }

      // Increment warning count
      antilinkSettings[message.from].warnings[message.sender] += 1;

      const warnings = antilinkSettings[message.from].warnings[message.sender];
      const maxWarnings = config.ANTILINK_WARNINGS || 4;

      // If warnings >= max, KICK the user
      if (warnings >= maxWarnings) {
        await client.groupParticipantsUpdate(
          message.from,
          [message.sender],
          "remove"
        );
        delete antilinkSettings[message.from].warnings[message.sender];

        return await client.sendMessage(message.from, {
          text: `🚫 @${message.sender.split("@")[0]} kicked after ${maxWarnings} warnings! 🚪`,
          mentions: [message.sender],
          ...contextInfo,
        });
      } else {
        return await client.sendMessage(message.from, {
          text: `⚠️ *Warning ${warnings}* for @${message.sender.split("@")[0]}\n` +
                `> Links are not allowed! Please avoid sending links.`,
          mentions: [message.sender],
          ...contextInfo,
        });
      }
    }

    // --- ACTION: "kick" ---
    if (action === "kick") {
      await client.groupParticipantsUpdate(
        message.from,
        [message.sender],
        "remove"
      );
      return await client.sendMessage(message.from, {
        text: `🚫 @${message.sender.split("@")[0]} kicked for sending a link! 🚪`,
        mentions: [message.sender],
        ...contextInfo,
      });
    }
  }
};