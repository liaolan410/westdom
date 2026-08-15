require('dotenv').config();
const { 
    Client, 
    GatewayIntentBits, 
    REST, 
    Routes, 
    SlashCommandBuilder, 
    EmbedBuilder, 
    ActionRowBuilder, 
    StringSelectMenuBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');
const express = require('express');
const axios = require('axios');

// --- ตั้งค่า Express สำหรับ Render Web Service เพื่อรันบน Koyeb 24 ชม. ---
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => {
    res.send('Bot is running and online 24/7!');
});
app.listen(PORT, () => {
    console.log(`Web server is listening on port ${PORT}`);
});

// --- ตั้งค่า Client บอท Discord ---
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// ==========================================
// ⚙️ ตั้งค่าสินค้า / ยศที่จะขาย
// ==========================================
let PRODUCTS = {
    "role1": { name: "@ผู้พันไก่⭐⭐⭐⭐⭐", roleId: "1535953453665484860", priceNum: 150, priceText: "150 บาท" },
    "role2": { name: "@High of Through 5G", roleId: "1535951229966884874", priceNum: 40, priceText: "40 บาท" },
    "role3": { name: "@VIPP", roleId: "1535556767172526090", priceNum: 25, priceText: "25 บาท" }, 
    "role4": { name: "@𝗛𝗲𝗹𝗹𝗼 𝗞𝗶𝘁𝘁𝘆", roleId: "1535547354097385512", priceNum: 5, priceText: "5 บาท" },
    "role5": { name: "@𝗞𝘂𝗿𝗼𝗺𝗶", roleId: "1535547494283481098", priceNum: 5, priceText: "5 บาท" },
    "role6": { name: "@𝗠𝘆 𝗠𝗲𝗹𝗼𝗱𝘆", roleId: "1535547435026219048", priceNum: 5, priceText: "5 บาท" },
    "role7": { name: "@𝗖𝗶𝗻𝗻𝗮𝗺𝗼𝗿𝗼𝗹𝗹", roleId: "1535547635333595169", priceNum: 5, priceText: "5 บาท" },
    "role8": { name: "@𝗣𝗼𝗺𝗽𝗼𝗺𝗽𝘂𝗿𝗶𝗻", roleId: "1535547690690023474", priceNum: 5, priceText: "5 บาท" },
    "role9": { name: "@𝗞𝗲𝗿𝗼𝗽𝗽𝗶", roleId: "1535547805412757624", priceNum: 5, priceText: "5 บาท" },
    "role10": { name: "@𝗕𝗮𝗱𝘁𝘇-𝗠𝗮𝗿𝘂", roleId: "1535547743488057374", priceNum: 5, priceText: "5 บาท" },
    "role11": { name: "@𝗣𝗼𝗰𝗵𝗮𝗰𝗰𝗼", roleId: "1535547863667449896", priceNum: 5, priceText: "5 บาท" },
    "role12": { name: "@𝗧𝘂𝘅𝗲𝗱𝗼 𝗦𝗮𝗺", roleId: "1535549201843363921", priceNum: 5, priceText: "5 บาท" },
    "role13": { name: "@𝗖𝗵𝗼𝗰𝗼𝗰𝗮𝘁", roleId: "1535548743989071882", priceNum: 5, priceText: "5 บาท" },
    "role14": { name: "@𝑻𝒊𝒏𝒌𝒚 𝑾𝒊𝒏𝒌𝒚", roleId: "1536243260052213760", priceNum: 10, priceText: "10 บาท" },
    "role15": { name: "@𝑫𝒊𝒑𝒔𝒚", roleId: "1536243346710728704", priceNum: 10, priceText: "10 บาท" },
    "role16": { name: "@𝑳𝒂𝒂𝑳𝒂", roleId: "1536243455548854383", priceNum: 10, priceText: "10 บาท" },
    "role17": { name: "@𝑷𝒐", roleId: "1536243525736468581", priceNum: 10, priceText: "10 บาท" },
    "role18": { name: "@EXP1000.0%", roleId: "1536202920523993118", priceNum: 30, priceText: "30 บาท" },
    "role19": { name: "@EXP500.0%", roleId: "1536205450188554261", priceNum: 25, priceText: "25 บาท" },
    "role20": { name: "@EXP250.0%", roleId: "1536205571731095645", priceNum: 20, priceText: "20 บาท" },
    "role21": { name: "@EXP100.0%", roleId: "1536205648331546684", priceNum: 15, priceText: "15 บาท" },
    "role22": { name: "@EXP50.0%", roleId: "1536205769035485245", priceNum: 10, priceText: "10 บาท" },
};

// ==========================================
// 🧧 ฟังก์ชัน API ดูดซองทรูมันนี่เข้าเบอร์ 0649583671
// ==========================================
async function redeemVoucher(voucherLink, expectedPrice) {
    try {
        let voucherHash = "";
        if (voucherLink.includes('?v=')) {
            voucherHash = voucherLink.split('?v=')[1].split('&')[0];
        } else {
            voucherHash = voucherLink.split('/').pop();
        }

        if (!voucherHash) {
            return { success: false, message: '❌ ลิงก์ซองทรูมันนี่ไม่ถูกต้อง' };
        }

        const myPhoneNumber = "0649583671"; // เบอร์วอเลทของคุณ
        const apiUrl = `https://gift.truemoney.com/campaign/vouchers/${voucherHash}/redeem`;

        const payload = {
            mobile: myPhoneNumber,
            voucher_hash: voucherHash
        };

        const response = await axios.post(apiUrl, payload, {
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            }
        });

        const data = response.data;

        if (data.status.code === 'SUCCESS') {
            const amount = parseFloat(data.data.my_ticket.amount_baht);
            
            if (amount < expectedPrice) {
                return { 
                    success: false, 
                    message: `❌ ยอดเงินในซองไม่พอ! (ใส่มา ${amount} บาท แต่ราคาสินค้าคือ ${expectedPrice} บาท)` 
                };
            }

            return { 
                success: true, 
                message: `ดูดซองสำเร็จ! เงินจำนวน ${amount} บาท เข้าเบอร์ ${myPhoneNumber} เรียบร้อยแล้ว`,
                amount: amount
            };
        } else {
            return { success: false, message: `❌ ไม่สามารถรับซองได้: ${data.status.message} (ซองอาจจะเต็ม หรือถูกใช้ไปแล้ว)` };
        }

    } catch (error) {
        console.error('Error redeeming voucher:', error.response?.data || error.message);
        return { success: false, message: '❌ เกิดข้อผิดพลาดในการเชื่อมต่อกับ TrueMoney API' };
    }
}

client.once('ready', async () => {
    console.log(`Logged in as ${client.user.tag}!`);

    const commands = [
        new SlashCommandBuilder()
            .setName('setup-shop')
            .setDescription('ส่งแผงร้านค้าหลักสำหรับเลือกซื้อสินค้า'),
    ];

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    try {
        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: commands },
        );
        console.log('Successfully registered application commands.');
    } catch (error) {
        console.error(error);
    }
});

client.on('interactionCreate', async interaction => {
    // 1. Slash Commands (/setup-shop)
    if (interaction.isChatInputCommand()) {
        if (!interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID)) {
            return interaction.reply({ content: '❌ คุณไม่มีสิทธิ์ใช้งานคำสั่งนี้!', ephemeral: true });
        }

        if (interaction.commandName === 'setup-shop') {
            const mainEmbed = new EmbedBuilder()
                .setTitle('🛍️ ระบบซื้อยศอัตโนมัติ 24 ชั่วโมง')
                .setDescription(
                    '👇 **เลือกยศที่ท่านต้องการซื้อได้จากเมนูด้านล่างนี้เลยครับ**\n\n' +
                    '⚠️ **ระบบทำงานตลอด 24 ชั่วโมง ได้รับยศทันทีหลังชำระเงินสำเร็จ**'
                )
                .setColor(0x2F3136)
                .setImage('https://cdn.discordapp.com/attachments/1529838279917174914/1536008334656675961/5G.png') 
                .setFooter({ text: 'KIMUJI VIP ( แหล่งรวมคลิปวงในหายาก ) แจ้งลบคลิปได้ตลอด' });

            // สร้าง Dropdown เมนูเลือกสินค้าโชว์หน้าห้องหลักทันที
            const options = Object.keys(PRODUCTS).map(key => ({
                label: PRODUCTS[key].name.replace('@', ''),
                description: `ราคา: ${PRODUCTS[key].priceText}`,
                value: key,
                emoji: '🔞'
            }));

            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId('select_role_shop')
                .setPlaceholder('[ กรุณาเลือกยศที่ต้องการซื้อที่นี่ ]')
                .addOptions(options);

            const rowMenu = new ActionRowBuilder().addComponents(selectMenu);
            const rowButtons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('show_prices')
                    .setLabel('💰 ดูราคายศทั้งหมด')
                    .setStyle(ButtonStyle.Primary)
            );

            await interaction.reply({ content: '✅ ส่งแผงร้านค้าสำเร็จ!', ephemeral: true });
            await interaction.channel.send({ embeds: [mainEmbed], components: [rowMenu, rowButtons] });
        }
    }

    // 2. ปุ่มดูราคายศทั้งหมด
    if (interaction.isButton() && interaction.customId === 'show_prices') {
        let productsText = Object.keys(PRODUCTS).map(key => 
            `🛒 **ยศ:** ${PRODUCTS[key].name} | 💰 **ราคา:** ${PRODUCTS[key].priceText}`
        ).join('\n');

        const priceEmbed = new EmbedBuilder()
            .setTitle('🛒 รายการยศและราคาบาททั้งหมด')
            .setDescription(productsText)
            .setColor(0x2F3136);

        await interaction.reply({ embeds: [priceEmbed], ephemeral: true });
    }

    // 3. เมื่อลูกค้าเลือกสินค้าจาก Dropdown ในห้องหลัก (แสดงปุ่มเลือกช่องทางชำระเงิน)
    if (interaction.isStringSelectMenu() && interaction.customId === 'select_role_shop') {
        const selectedKey = interaction.values[0];
        const product = PRODUCTS[selectedKey];

        const selectEmbed = new EmbedBuilder()
            .setTitle('💳 เลือกช่องทางการชำระเงิน')
            .setDescription(`สินค้าที่คุณเลือก: **${product.name}**\nราคา: **${product.priceText}**\n\nกรุณาเลือกช่องทางชำระเงินด้านล่างครับ:`)
            .setColor(0x3498DB);

        const payMethodRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`pay_truemoney_${selectedKey}`)
                .setLabel('TrueMoney (ซองอังเปา - รับยศออโต้)')
                .setEmoji('🧧')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`pay_qrcode_${selectedKey}`)
                .setLabel('QR Code ธนาคาร')
                .setEmoji('🏦')
                .setStyle(ButtonStyle.Secondary)
        );

        await interaction.reply({ embeds: [selectEmbed], components: [payMethodRow], ephemeral: true });
    }

    // 4. กดปุ่มเลือกจ่ายผ่าน "ซองอังเปา" (เปิด Modal ให้กรอกลิงก์)
    if (interaction.isButton() && interaction.customId.startsWith('pay_truemoney_')) {
        const selectedKey = interaction.customId.replace('pay_truemoney_', '');
        
        const modal = new ModalBuilder()
            .setCustomId(`voucher_modal_${selectedKey}`)
            .setTitle('TrueMoney Voucher');

        const linkInput = new TextInputBuilder()
            .setCustomId('voucher_link')
            .setLabel('วางลิงก์ซองของขวัญที่นี่ *')
            .setPlaceholder('https://gift.truemoney.com/campaign/?v=xxxxxxxxxxxxxxxxxxxx')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        modal.addComponents(new ActionRowBuilder().addComponents(linkInput));
        await interaction.showModal(modal);
    }

    // 5. กดปุ่มเลือกจ่ายผ่าน "QR Code ธนาคาร"
    if (interaction.isButton() && interaction.customId.startsWith('pay_qrcode_')) {
        const selectedKey = interaction.customId.replace('pay_qrcode_', '');
        const product = PRODUCTS[selectedKey];

        const qrEmbed = new EmbedBuilder()
            .setTitle('🏦 ชำระเงินผ่าน QR Code ธนาคาร')
            .setDescription(`สินค้า: **${product.name}**\nราคา: **${product.priceText}**\n\n📱 **สแกน QR Code เพื่อโอนเงินด้านล่างนี้ได้เลยครับ**\n*(โอนแล้วส่งรูปสลิปให้แอดมินตรวจสอบเพื่อรับยศ)*`)
            .setColor(0x9B59B6)
            .setImage('https://cdn.discordapp.com/attachments/1529838279917174914/1535972267643768842/Y2K_Instagram_Post.png');

        await interaction.reply({ embeds: [qrEmbed], ephemeral: true });
    }

    // 6. ลูกค้าส่งลิงก์ซองเข้ามา -> ดูดซองอัตโนมัติ + ให้ยศอัตโนมัติทันที
    if (interaction.isModalSubmit() && interaction.customId.startsWith('voucher_modal_')) {
        const selectedKey = interaction.customId.replace('voucher_modal_', '');
        const voucherLink = interaction.fields.getTextInputValue('voucher_link');
        const product = PRODUCTS[selectedKey];

        await interaction.deferReply({ ephemeral: true });

        // เรียกใช้ฟังก์ชัน API ดูดซองเข้าเบอร์ 0649583671 ทันที
        const result = await redeemVoucher(voucherLink, product.priceNum);

        if (!result.success) {
            return interaction.editReply({ content: result.message });
        }

        // ดูดซองสำเร็จ ทำการเพิ่มยศให้ลูกค้าทันที
        try {
            const member = interaction.member;
            await member.roles.add(product.roleId);

            const successEmbed = new EmbedBuilder()
                .setTitle('🎉 ชำระเงินสำเร็จ (Auto)')
                .setDescription(`ระบบดูดซองเงินเข้าวอเลทสำเร็จ จำนวน **${result.amount} บาท**\nและเพิ่มยศ **${product.name}** ให้คุณเรียบร้อยแล้วครับ!`)
                .setColor(0x2ECC71);

            await interaction.editReply({ embeds: [successEmbed] });

            // 📝 ส่ง Log ประวัติการขายไปห้อง Log แอดมิน
            try {
                const logChannel = await interaction.guild.channels.fetch(process.env.LOG_CHANNEL_ID);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('📋 บันทึกประวัติการขายอัตโนมัติ (Auto Shop Log)')
                        .setColor(0x00FF00)
                        .addFields(
                            { name: '👤 ลูกค้า', value: `${member.user.tag} (${member.id})`, inline: true },
                            { name: '📦 สินค้าที่ซื้อ', value: `${product.name} (${product.priceText})`, inline: true },
                            { name: '💳 ช่องทาง', value: 'ซองอังเปา TrueMoney (Auto)', inline: true },
                            { name: '💰 ยอดเงิน', value: `${result.amount} บาท (เข้าเบอร์ 0649583671)`, inline: true },
                            { name: '🔗 ข้อมูลซอง', value: `||${voucherLink}||`, inline: false }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [logEmbed] });
                }
            } catch (logErr) {
                console.error('ไม่สามารถส่ง Log ได้:', logErr);
            }

        } catch (err) {
            console.error(err);
            await interaction.editReply({ content: '⚠️ ดูดเงินสำเร็จแล้ว แต่เกิดข้อผิดพลาดในการเพิ่มยศ (กรุณาแคปรูปแจ้งแอดมินเพื่อรับยศ)' });
        }
    }
});

client.login(process.env.DISCORD_TOKEN);