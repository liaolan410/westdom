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
    ChannelType, 
    PermissionsBitField,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');
const express = require('express');

// --- ตั้งค่า Express สำหรับ Render Web Service ---
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => {
    res.send('Bot is running and online!');
});
app.listen(PORT, () => {
    console.log(`Web server is listening on port ${PORT}`);
});

// --- ตั้งค่า Client บอท ---
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// ==========================================
// ⚙️ ตั้งค่าสินค้า / ยศที่จะขาย (สามารถแก้ไขผ่านคำสั่ง /edit-shop ได้)
// ==========================================
let PRODUCTS = {
    "role1": {
        name: "@ผู้พันไก่⭐⭐⭐⭐⭐",
        roleId: "1535953453665484860", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "150 วอเลท / 150 บาท"
    },
    "role2": {
        name: "@High of Through 5G",
        roleId: "1535951229966884874", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "40 วอเลท / 40 บาท"
    },
    "role3": {
        name: "@VIPP",
        roleId: "1535556767172526090", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "25 วอเลท / 25 บาท"
    }, 
    "role4": {
        name: "@𝗛𝗲𝗹𝗹𝗼 𝗞𝗶𝘁𝘁𝘆",
        roleId: "1535547354097385512", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role5": {
        name: "@𝗞𝘂𝗿𝗼𝗺𝗶",
        roleId: "1535547494283481098", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role6": {
        name: "@𝗠𝘆 𝗠𝗲𝗹𝗼𝗱𝘆",
        roleId: "1535547435026219048", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role7": {
        name: "@𝗖𝗶𝗻𝗻𝗮𝗺𝗼𝗿𝗼𝗹𝗹",
        roleId: "1535547635333595169", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role8": {
        name: "@𝗣𝗼𝗺𝗽𝗼𝗺𝗽𝘂𝗿𝗶𝗻",
        roleId: "1535547690690023474", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role9": {
        name: "@𝗞𝗲𝗿𝗼𝗽𝗽𝗶",
        roleId: "1535547805412757624", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role10": {
        name: "@𝗕𝗮𝗱𝘁𝘇-𝗠𝗮𝗿𝘂",
        roleId: "1535547743488057374", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role11": {
        name: "@𝗣𝗼𝗰𝗵𝗮𝗰𝗰𝗼",
        roleId: "1535547863667449896", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role12": {
        name: "@𝗧𝘂𝘅𝗲𝗱𝗼 𝗦𝗮𝗺",
        roleId: "1535549201843363921", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role13": {
        name: "@𝗖𝗵𝗼𝗰𝗼𝗰𝗮𝘁",
        roleId: "1535548743989071882", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "5 วอเลท / 5 บาท"
    },
    "role14": {
        name: "@𝑻𝒊𝒏𝒌𝒚 𝑾𝒊𝒏𝒌𝒚",
        roleId: "1536243260052213760", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "10 วอเลท / 10 บาท"
    },
    "role15": {
        name: "@𝑫𝒊𝒑𝒔𝒚",
        roleId: "1536243346710728704", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "10 วอเลท / 10 บาท"
    },
    "role16": {
        name: "@𝑳𝒂𝒂𝑳𝒂",
        roleId: "1536243455548854383", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "10 วอเลท / 10 บาท"
    },
    "role17": {
        name: "@𝑷𝒐",
        roleId: "1536243525736468581", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "10 วอเลท / 10 บาท"
    },
    "role18": {
        name: "@EXP1000.0%",
        roleId: "1536202920523993118", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "30 วอเลท / 30 บาท"
    },
    "role19": {
        name: "@EXP500.0%",
        roleId: "1536205450188554261", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "25 วอเลท / 25 บาท"
    },
    "role20": {
        name: "@EXP250.0%",
        roleId: "1536205571731095645", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "20 วอเลท / 20 บาท"
    },
    "role21": {
        name: "@EXP100.0%",
        roleId: "1536205648331546684", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "15 วอเลท / 15 บาท"
    },
    "role22": {
        name: "@EXP50.0%",
        roleId: "1536205769035485245", // 👈 ใส่ ID ยศจริงของคุณตรงนี้ครั้งเดียวจบ
        price: "10 วอเลท / 10 บาท"
    },
};

client.once('ready', async () => {
    console.log(`Logged in as ${client.user.tag}!`);

    // ลงทะเบียน Slash Commands เพิ่ม /edit-shop เข้าไป
    const commands = [
        new SlashCommandBuilder()
            .setName('setup-shop')
            .setDescription('ส่งข้อความร้านค้าขายยศและปุ่มเปิดทิกเก็ต'),
        new SlashCommandBuilder()
            .setName('edit-shop')
            .setDescription('แก้ไขชื่อหรือราคาสินค้าผ่านหน้าต่าง Discord')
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

// --- จัดการคำสั่ง Slash Commands และปุ่ม/เมนูต่างๆ ---
client.on('interactionCreate', async interaction => {
    // 1. จัดการคำสั่ง Slash Commands ทั่วไป
    if (interaction.isChatInputCommand()) {
        // เช็คสิทธิ์แอดมินสำหรับคำสั่งจัดการ
        if (!interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID)) {
            return interaction.reply({ content: '❌ คุณไม่มีสิทธิ์ใช้งานคำสั่งนี้!', ephemeral: true });
        }

        if (interaction.commandName === 'setup-shop') {
            const shopEmbed = new EmbedBuilder()
                .setTitle('🛒 ร้านค้าซื้อยศอัตโนมัติ (Role Shop)')
                .setDescription('ยินดีต้อนรับสู่ร้านค้าหลักของเซิร์ฟเวอร์!\n\n**📋 วิธีการซื้อสินค้า:**\n1. กดปุ่ม **"🎫 เปิดทิกเก็ตซื้อยศ"** ด้านล่าง\n2. เลือกยศที่ท่านต้องการซื้อจากเมนูในห้องทิกเก็ตส่วนตัว\n3. สแกน QR Code ชำระเงินและส่งสลิปให้แอดมินตรวจสอบ')
                .setColor(0x00FFCC)
                .setImage('https://cdn.discordapp.com/attachments/1529838279917174914/1536008334656675961/5G.png?ex=6a79d6bc&is=6a78853c&hm=b75842d1cdf1d2e0231b5e4ac3fdfca391ea5499cf05c49f83de2944e0830668&')
                .setFooter({ text: 'เปิดTicketแล้ว • By.Through5GTicket' });

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('open_ticket')
                    .setLabel('🎫 เปิดทิกเก็ตซื้อยศ')
                    .setStyle(ButtonStyle.Success)
            );

            await interaction.reply({ content: '✅ ส่งแผงร้านค้าสำเร็จ!', ephemeral: true });
            await interaction.channel.send({ embeds: [shopEmbed], components: [row] });
        }

        // คำสั่ง /edit-shop เปิดหน้าต่าง Modal ให้กรอกแก้ไข
        if (interaction.commandName === 'edit-shop') {
            const modal = new ModalBuilder()
                .setCustomId('edit_shop_modal')
                .setTitle('✏️ แก้ไขข้อมูลสินค้าในร้านค้า');

            const idInput = new TextInputBuilder()
                .setCustomId('product_id')
                .setLabel('รหัสสินค้า (เช่น role1, role2)')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const nameInput = new TextInputBuilder()
                .setCustomId('product_name')
                .setLabel('ชื่อยศใหม่')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const priceInput = new TextInputBuilder()
                .setCustomId('product_price')
                .setLabel('ราคาใหม่ (เช่น 100 บาท)')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            modal.addComponents(
                new ActionRowBuilder().addComponents(idInput),
                new ActionRowBuilder().addComponents(nameInput),
                new ActionRowBuilder().addComponents(priceInput)
            );

            await interaction.showModal(modal);
        }
    }

    // 2. จัดการเมื่อกด Submit หน้าต่าง Modal แก้ไขข้อมูลสินค้า
    if (interaction.isModalSubmit() && interaction.customId === 'edit_shop_modal') {
        const productId = interaction.fields.getTextInputValue('product_id');
        const newName = interaction.fields.getTextInputValue('product_name');
        const newPrice = interaction.fields.getTextInputValue('product_price');

        if (PRODUCTS[productId]) {
            PRODUCTS[productId].name = newName;
            PRODUCTS[productId].price = newPrice;
            await interaction.reply({ content: `✅ อัปเดตสินค้า **${productId}** เป็น:\nชื่อ: **${newName}**\nราคา: **${newPrice}** เรียบร้อยแล้ว!`, ephemeral: true });
        } else {
            await interaction.reply({ content: `❌ ไม่พบรหัสสินค้า "${productId}" ในระบบ (ตรวจสอบรหัสให้ถูกต้อง เช่น role_vip_1)`, ephemeral: true });
        }
    }

    // --- จัดการปุ่มกดเปิดทิกเก็ต ---
    if (interaction.isButton() && interaction.customId === 'open_ticket') {
        const guild = interaction.guild;
        const member = interaction.member;

        try {
            const ticketChannel = await guild.channels.create({
                name: `ticket-${member.user.username}`,
                type: ChannelType.GuildText,
                permissionOverwrites: [
                    {
                        id: guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel],
                    },
                    {
                        id: member.id,
                        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory],
                    },
                    {
                        id: process.env.ADMIN_ROLE_ID,
                        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory],
                    },
                ],
            });

            const ticketEmbed = new EmbedBuilder()
                .setTitle(`🎫 ห้องซื้อยศของคุณ: ${member.user.username}`)
                .setDescription('กรุณาเลือกยศที่คุณต้องการซื้อจากเมนูด้านล่างนี้ ระบบจะแสดง QR Code สำหรับชำระเงินขึ้นมาทันทีครับ')
                .setColor(0xF1C40F);

            const options = Object.keys(PRODUCTS).map(key => ({
                label: PRODUCTS[key].name,
                description: `ราคา: ${PRODUCTS[key].price}`,
                value: key,
            }));

            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId('select_role_shop')
                .setPlaceholder('🔽 กรุณาเลือกยศที่ต้องการซื้อที่นี่')
                .addOptions(options);

            const rowMenu = new ActionRowBuilder().addComponents(selectMenu);

            const closeButton = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('close_ticket')
                    .setLabel('🔒 ปิดทิกเก็ตนี้')
                    .setStyle(ButtonStyle.Danger)
            );

            await ticketChannel.send({ 
                content: `สวัสดีครับ ${member}, ยินดีต้อนรับสู่ห้องทิกเก็ต!`, 
                embeds: [ticketEmbed], 
                components: [rowMenu, closeButton] 
            });

            await interaction.reply({ content: `✅ เปิดห้องทิกเก็ตให้คุณแล้วที่: ${ticketChannel}`, ephemeral: true });

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: '❌ เกิดข้อผิดพลาดในการสร้างห้องทิกเก็ต', ephemeral: true });
        }
    }

    // --- จัดการเมื่อลูกค้าเลือกยศจาก Dropdown Menu (แสดง QR Code) ---
    if (interaction.isStringSelectMenu() && interaction.customId === 'select_role_shop') {
        const selectedKey = interaction.values[0];
        const product = PRODUCTS[selectedKey];

        const confirmEmbed = new EmbedBuilder()
            .setTitle('🛒 รายละเอียดการชำระเงิน')
            .setDescription(`คุณได้เลือก: **${product.name}**\nราคา: **${product.price}**\n\n📱 **สแกน QR Code ด้านล่างเพื่อชำระเงินได้เลยครับ**\n*(โอนเงินแล้วรบกวนส่งสลิปไว้ในห้องนี้ เพื่อให้แอดมินตรวจสอบและกดยืนยันยศ)*`)
            .setColor(0x3498DB)
            .setImage('https://cdn.discordapp.com/attachments/1529838279917174914/1535972267643768842/Y2K_Instagram_Post.png?ex=6a79b525&is=6a7863a5&hm=f6a389b7895f31c8683589841128f0116a2a0e3319ec984d7435800305974bfe&');

        const adminActionRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`approve_${selectedKey}_${interaction.user.id}`)
                .setLabel('✅ ยืนยันการชำระเงินและให้ยศ (สำหรับแอดมิน)')
                .setStyle(ButtonStyle.Primary)
        );

        await interaction.reply({ embeds: [confirmEmbed], components: [adminActionRow] });
    }

    // --- แอดมินกดปุ่มยืนยันเพื่อให้ยศเด้งเข้าตัวลูกค้า + ส่ง Log ไปห้องบันทึกประวัติ ---
    if (interaction.isButton() && interaction.customId.startsWith('approve_')) {
        if (!interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID)) {
            return interaction.reply({ content: '❌ ปุ่มนี้สำหรับแอดมินเท่านั้น!', ephemeral: true });
        }

        const parts = interaction.customId.split('_');
        const productKey = parts[1];
        const targetUserId = parts[2];
        const product = PRODUCTS[productKey];

        try {
            const targetMember = await interaction.guild.members.fetch(targetUserId);
            await targetMember.roles.add(product.roleId);

            const successEmbed = new EmbedBuilder()
                .setTitle('🎉 ทำรายการสำเร็จ!')
                .setDescription(`แอดมินได้ตรวจสอบยอดเงินและทำการเพิ่มยศ **${product.name}** ให้กับ ${targetMember} เรียบร้อยแล้วครับ!`)
                .setColor(0x2ECC71);

            await interaction.update({ embeds: [successEmbed], components: [] });
            await interaction.channel.send(`🎉 ยินดีด้วยครับ ${targetMember} ได้รับยศเรียบร้อยแล้ว!`);

            // 📝 ระบบส่ง Log ประวัติการขายไปยังห้องที่กำหนด
            try {
                const logChannel = await interaction.guild.channels.fetch(process.env.LOG_CHANNEL_ID);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('📋 บันทึกประวัติการขาย (Sales Log)')
                        .setColor(0x00FF00)
                        .addFields(
                            { name: '👤 ลูกค้า', value: `${targetMember.user.tag} (${targetMember.id})`, inline: true },
                            { name: '📦 สินค้าที่ซื้อ', value: `${product.name} (${product.price})`, inline: true },
                            { name: '🛡️ แอดมินผู้อนุมัติ', value: `${interaction.user.tag}`, inline: true }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [logEmbed] });
                }
            } catch (logErr) {
                console.error('ไม่สามารถส่ง Log ได้ โปรดตรวจสอบ LOG_CHANNEL_ID ใน .env:', logErr);
            }

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: '❌ เกิดข้อผิดพลาดในการเพิ่มยศ (ตรวจสอบว่า Bot มีตำแหน่งยศสูงกว่ายศที่จะให้ และบอทเปิดสิทธิ์ Manage Roles แล้วหรือยัง)', ephemeral: true });
        }
    }

    // --- ปิดทิกเก็ต ---
    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply({ content: '🔒 กำลังปิดห้องทิกเก็ตใน 5 วินาที...' });
        setTimeout(() => {
            interaction.channel.delete().catch(() => {});
        }, 5000);
    }
});

client.login(process.env.DISCORD_TOKEN);