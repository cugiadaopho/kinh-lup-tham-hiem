import argparse
import asyncio
import json
import os
from pathlib import Path

import edge_tts

OUT_ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "voices")

# Cute, warm, child-friendly neural voices across 8 global languages:
VOICE_PROFILES = {
    "vi": ("vi-VN-HoaiMyNeural", "-8%", "+20Hz"),
    "en": ("en-US-AnaNeural", "-6%", "+6Hz"),
    "zh": ("zh-CN-XiaoxiaoNeural", "-15%", "+0Hz"),
    "ja": ("ja-JP-NanamiNeural", "-8%", "+16Hz"),
    "ko": ("ko-KR-SunHiNeural", "-8%", "+16Hz"),
    "fr": ("fr-FR-EloiseNeural", "-6%", "+4Hz"),
    "es": ("es-ES-ElviraNeural", "-8%", "+16Hz"),
    "de": ("de-DE-AmalaNeural", "-8%", "+16Hz"),
}

CLIPS = {
    # === Màn 1: Khu Rừng Nắng Sớm ===
    "rabbit": {"vi": "Thỏ Nâu!", "en": "Brown Rabbit!", "zh": "小棕兔！", "ja": "ちゃうさぎ！", "ko": "갈색 토끼!", "fr": "Lapin Brun!", "es": "Conejo Marrón!", "de": "Brauner Hase!"},
    "squirrel": {"vi": "Sóc Đỏ!", "en": "Red Squirrel!", "zh": "小红松鼠！", "ja": "あかりす！", "ko": "붉은 다람쥐!", "fr": "Écureuil Roux!", "es": "Ardilla Roja!", "de": "Eichhörnchen!"},
    "hedgehog": {"vi": "Nhím Gai!", "en": "Hedgehog!", "zh": "小刺猬！", "ja": "はりねずみ！", "ko": "고슴도치!", "fr": "Hérisson!", "es": "Erizo!", "de": "Kleiner Igel!"},
    "frog": {"vi": "Ếch Cây!", "en": "Tree Frog!", "zh": "小树蛙！", "ja": "あまがえる！", "ko": "청개구리!", "fr": "Rainette!", "es": "Rana Arbórea!", "de": "Laubfrosch!"},
    "chameleon": {"vi": "Tắc Kè Hoa!", "en": "Chameleon!", "zh": "变色龙！", "ja": "カメレオン！", "ko": "카멜레온!", "fr": "Caméléon!", "es": "Camaleón!", "de": "Chamäleon!"},
    "owl": {"vi": "Cú Mèo Trắng!", "en": "Snowy Owl!", "zh": "雪鸮！", "ja": "しろふくろう！", "ko": "흰올빼미!", "fr": "Harfang Blanc!", "es": "Búho Nival!", "de": "Schneeeule!"},
    "celebrate": {"vi": "Hoan hô, chiếc đèn sao sáng rực rồi", "en": "Hooray! The starlight lantern is glowing!", "zh": "太棒啦，星星灯亮起来了！", "ja": "やったね！ほしのランタンがひかったよ！", "ko": "와아, 별빛 등불이 반짝반짝 빛나요!", "fr": "Bravo ! La lanterne étoilée brille !", "es": "¡Bravo! ¡La linterna de estrellas brilla!", "de": "Hurra! Die Sternenlaterne leuchtet!"},

    # === Màn 2: Vườn Cỡ Hạt Đậu ===
    "ant": {"vi": "Kiến Thợ!", "en": "Worker Ant!", "zh": "小工蚁！", "ja": "はたらきあり！", "ko": "일개미!", "fr": "Fourmi!", "es": "Hormiga!", "de": "Ameise!"},
    "snail": {"vi": "Ốc Sên!", "en": "Garden Snail!", "zh": "小蜗牛！", "ja": "かたつむり！", "ko": "달팽이!", "fr": "Escargot!", "es": "Caracol!", "de": "Schnecke!"},
    "butterfly": {"vi": "Bướm Chúa!", "en": "Monarch Butterfly!", "zh": "帝王蝶！", "ja": "おおかばまだら！", "ko": "제왕나비!", "fr": "Papillon Monarque!", "es": "Mariposa Monarca!", "de": "Monarchfalter!"},
    "ladybug": {"vi": "Bọ Rùa!", "en": "Ladybug!", "zh": "小瓢虫！", "ja": "てんとうむし！", "ko": "무당벌레!", "fr": "Coccinelle!", "es": "Mariquita!", "de": "Marienkäfer!"},
    "bee": {"vi": "Ong Mật!", "en": "Honeybee!", "zh": "小蜜蜂！", "ja": "みつばち！", "ko": "꿀벌!", "fr": "Abeille!", "es": "Abeja!", "de": "Honigbiene!"},
    "firefly": {"vi": "Đom Đóm!", "en": "Firefly!", "zh": "小萤火虫！", "ja": "ほたる！", "ko": "반딧불이!", "fr": "Luciole!", "es": "Luciérnaga!", "de": "Glühwürmchen!"},
    "garden_celebrate": {"vi": "Tuyệt vời, khu vườn tí hon sáng lung linh rồi", "en": "Wonderful! The tiny garden is sparkling!", "zh": "太美啦，小小花园闪闪发光了！", "ja": "すてき！ちいさなにわがキラキラひかったよ！", "ko": "멋져요, 작은 정원이 반짝반짝 빛나요!", "fr": "Merveilleux ! Le petit jardin brille !", "es": "¡Maravilloso! ¡El pequeño jardín brilla!", "de": "Wunderbar! Der kleine Garten funkelt!"},

    # === Màn 3: Đáy Biển San Hô ===
    "clownfish": {"vi": "Cá Hề!", "en": "Clownfish!", "zh": "小丑鱼！", "ja": "くまのみ！", "ko": "흰동가리!", "fr": "Poisson-Clown!", "es": "Pez Payaso!", "de": "Clownfisch!"},
    "starfish": {"vi": "Sao Biển!", "en": "Starfish!", "zh": "小海星！", "ja": "ひとで！", "ko": "불가사리!", "fr": "Étoile de Mer!", "es": "Estrella de Mar!", "de": "Seestern!"},
    "octopus": {"vi": "Bạch Tuộc Con!", "en": "Baby Octopus!", "zh": "小章鱼！", "ja": "こたこ！", "ko": "아기 문어!", "fr": "Bébé Pieuvre!", "es": "Pulpito!", "de": "Baby-Krake!"},
    "turtle": {"vi": "Rùa Biển!", "en": "Sea Turtle!", "zh": "小海龟！", "ja": "うみがめ！", "ko": "바다거북!", "fr": "Tortue de Mer!", "es": "Tortuga Marina!", "de": "Meeresschildkröte!"},
    "seahorse": {"vi": "Cá Ngựa!", "en": "Seahorse!", "zh": "小海马！", "ja": "たつのおとしご！", "ko": "해마!", "fr": "Hippocampe!", "es": "Caballito de Mar!", "de": "Seepferdchen!"},
    "jellyfish": {"vi": "Sứa Phát Sáng!", "en": "Glowing Jellyfish!", "zh": "发光水母！", "ja": "ひかるくらげ！", "ko": "빛나는 해파리!", "fr": "Méduse Lumineuse!", "es": "Medusa Brillante!", "de": "Leuchtqualle!"},
    "coral_celebrate": {"vi": "Hoan hô, đáy biển san hô tỏa sáng rồi", "en": "Hooray! The coral reef is glowing!", "zh": "太棒啦，珊瑚海发光啦！", "ja": "やったね！さんごのうみがひかったよ！", "ko": "와아, 산호 바다가 빛나요!", "fr": "Bravo ! Le récif de corail brille !", "es": "¡Bravo! ¡El arrecife de coral brilla!", "de": "Hurra! Das Korallenriff leuchtet!"},

    # === Màn 4: Vùng Tuyết Cực Quang ===
    "penguin": {"vi": "Chim Cánh Cụt!", "en": "Baby Penguin!", "zh": "小企鹅！", "ja": "ぺんぎん！", "ko": "아기 펭귄!", "fr": "Bébé Manchot!", "es": "Pingüinito!", "de": "Kleiner Pinguin!"},
    "seal": {"vi": "Hải Cẩu Bông!", "en": "Baby Seal!", "zh": "小海豹！", "ja": "あざらし！", "ko": "아기 물범!", "fr": "Bébé Phoque!", "es": "Foquita!", "de": "Kleine Robbe!"},
    "arctic_fox": {"vi": "Cáo Tuyết!", "en": "Arctic Fox!", "zh": "北极狐！", "ja": "ほっきょくぎつね！", "ko": "북극여우!", "fr": "Renard Polaire!", "es": "Zorro Ártico!", "de": "Polarfuchs!"},
    "arctic_hare": {"vi": "Thỏ Bắc Cực!", "en": "Arctic Hare!", "zh": "北极兔！", "ja": "ほっきょくうさぎ！", "ko": "북극토끼!", "fr": "Lièvre Arctique!", "es": "Liebre Ártica!", "de": "Schneehase!"},
    "reindeer": {"vi": "Tuần Lộc Con!", "en": "Baby Reindeer!", "zh": "小驯鹿！", "ja": "となかい！", "ko": "아기 순록!", "fr": "Bébé Renne!", "es": "Renito!", "de": "Kleines Rentier!"},
    "polar_bear": {"vi": "Gấu Trắng!", "en": "Polar Bear Cub!", "zh": "北极熊宝宝！", "ja": "しろくま！", "ko": "북극곰!", "fr": "Ourson Polaire!", "es": "Osito Polar!", "de": "Eisbärbaby!"},
    "snow_celebrate": {"vi": "Đẹp quá, bầu trời cực quang lung linh rồi", "en": "Amazing! The snowy aurora is shining!", "zh": "好美呀，极光雪谷闪亮啦！", "ja": "すごい！オーロラがキラキラひかったよ！", "ko": "멋져요, 오로라 눈마을이 빛나요!", "fr": "Superbe ! Les aurores brillent !", "es": "¡Increíble! ¡La aurora brilla!", "de": "Wunderbar! Das Polarlicht leuchtet!"},

    # === Màn 5: Thảo Nguyên Nắng Gió ===
    "meerkat": {"vi": "Chồn Meerkat!", "en": "Meerkat!", "zh": "小狐獴！", "ja": "みーあきゃっと！", "ko": "미어캣!", "fr": "Suricate!", "es": "Suricata!", "de": "Erdmännchen!"},
    "lion_cub": {"vi": "Sư Tử Con!", "en": "Lion Cub!", "zh": "小狮子！", "ja": "らいおんのこ！", "ko": "아기 사자!", "fr": "Lionceau!", "es": "Leoncito!", "de": "Löwenbaby!"},
    "zebra": {"vi": "Ngựa Vằn!", "en": "Baby Zebra!", "zh": "小斑马！", "ja": "しまうま！", "ko": "아기 얼룩말!", "fr": "Bébé Zèbre!", "es": "Cebrita!", "de": "Kleines Zebra!"},
    "elephant": {"vi": "Voi Con!", "en": "Baby Elephant!", "zh": "小象！", "ja": "こぞう！", "ko": "아기 코끼리!", "fr": "Éléphanteau!", "es": "Elefantito!", "de": "Elefantenbaby!"},
    "giraffe": {"vi": "Hươu Cao Cổ Con!", "en": "Baby Giraffe!", "zh": "小长颈鹿！", "ja": "きりんのこ！", "ko": "아기 기린!", "fr": "Girafon!", "es": "Jirafita!", "de": "Giraffenbaby!"},
    "flamingo": {"vi": "Chim Hồng Hạc!", "en": "Flamingo!", "zh": "火烈鸟！", "ja": "ふらみんご！", "ko": "홍학!", "fr": "Flamant Rose!", "es": "Flamenco!", "de": "Flamingo!"},
    "savanna_celebrate": {"vi": "Tuyệt vời, thảo nguyên đầy sao sáng rồi", "en": "Yay! The golden savanna is glowing!", "zh": "太棒啦，大草原闪闪发光啦！", "ja": "やったね！サバンナのよぞらがひかったよ！", "ko": "와아, 초원에 별빛이 가득해요!", "fr": "Bravo ! La savane étoilée brille !", "es": "¡Bravo! ¡La sabana brilla!", "de": "Hurra! Die Savanne funkelt!"},

    # === Màn 6: Nông Trại Hạnh Phúc ===
    "chick": {"vi": "Gà Con!", "en": "Baby Chick!", "zh": "小黄鸡！", "ja": "ひよこ！", "ko": "병아리!", "fr": "Poussin!", "es": "Pollito!", "de": "Küken!"},
    "sheep": {"vi": "Cừu Bông!", "en": "Fluffy Lamb!", "zh": "小绵羊！", "ja": "こひつじ！", "ko": "아기 양!", "fr": "Agneau!", "es": "Corderito!", "de": "Lämmchen!"},
    "piglet": {"vi": "Lợn Hồng!", "en": "Pink Piglet!", "zh": "小粉猪！", "ja": "こぶた！", "ko": "아기 돼지!", "fr": "Porcelet!", "es": "Cerdito!", "de": "Ferkel!"},
    "duckling": {"vi": "Vịt Bầu!", "en": "Duckling!", "zh": "小鸭子！", "ja": "あひるのこ！", "ko": "아기 오리!", "fr": "Caneton!", "es": "Patito!", "de": "Entenküken!"},
    "kitten": {"vi": "Mèo Mướp!", "en": "Tabby Kitten!", "zh": "小橘猫！", "ja": "こねこ！", "ko": "아기 고양이!", "fr": "Chaton!", "es": "Gatito!", "de": "Kätzchen!"},
    "calf": {"vi": "Bê Con!", "en": "Baby Calf!", "zh": "小牛犊！", "ja": "こうし！", "ko": "송아지!", "fr": "Petit Veau!", "es": "Ternerito!", "de": "Kälbchen!"},
    "farm_celebrate": {"vi": "Hoan hô, nông trại vui vẻ sáng rực rồi", "en": "Hooray! The cozy farm is glowing!", "zh": "太棒啦，快乐农场亮起来啦！", "ja": "やったね！のうじょうがキラキラひかったよ！", "ko": "와아, 즐거운 농장이 반짝여요!", "fr": "Bravo ! La jolie ferme brille !", "es": "¡Bravo! ¡La granja brilla!", "de": "Hurra! Der Bauernhof leuchtet!"},

    # === Màn 7: Rừng Mưa Nhiệt Đới ===
    "monkey": {"vi": "Khỉ Con!", "en": "Baby Monkey!", "zh": "小猴子！", "ja": "こざる！", "ko": "아기 원숭이!", "fr": "Bébé Singe!", "es": "Monito!", "de": "Äffchen!"},
    "red_panda": {"vi": "Gấu Trúc Đỏ!", "en": "Red Panda!", "zh": "小熊猫！", "ja": "れっさーぱんだ！", "ko": "레서판다!", "fr": "Panda Roux!", "es": "Panda Rojo!", "de": "Roter Panda!"},
    "sloth": {"vi": "Lười Nâu!", "en": "Baby Sloth!", "zh": "小树懒！", "ja": "なまけもの！", "ko": "나무늘보!", "fr": "Paresseux!", "es": "Perezoso!", "de": "Faultier!"},
    "dart_frog": {"vi": "Ếch Phi Tiêu!", "en": "Blue Dart Frog!", "zh": "蓝箭毒蛙！", "ja": "やどくがえる！", "ko": "독화살개구리!", "fr": "Grenouille Bleue!", "es": "Rana Azul!", "de": "Pfeilgiftfrosch!"},
    "parrot": {"vi": "Vẹt Cầu Vồng!", "en": "Rainbow Parrot!", "zh": "彩虹鹦鹉！", "ja": "にじいろおうむ！", "ko": "무지개 앵무새!", "fr": "Perroquet!", "es": "Loro Arcoíris!", "de": "Papagei!"},
    "toucan": {"vi": "Chim Toucan!", "en": "Toucan!", "zh": "巨嘴鸟！", "ja": "おおはし！", "ko": "큰부리새!", "fr": "Toucan!", "es": "Tucán!", "de": "Tukan!"},
    "rainforest_celebrate": {"vi": "Tuyệt vời, khu rừng mưa sáng rực ánh sao", "en": "Wonderful! The rainforest is sparkling!", "zh": "太美啦，热带雨林发光啦！", "ja": "すてき！ジャングルがキラキラひかったよ！", "ko": "멋져요, 열대우림이 반짝여요!", "fr": "Merveilleux ! La forêt brille !", "es": "¡Maravilloso! ¡La selva brilla!", "de": "Wunderbar! Der Regenwald funkelt!"},

    # === Màn 8: Ốc Đảo Sa Mạc ===
    "fennec_fox": {"vi": "Cáo Tai To!", "en": "Fennec Fox!", "zh": "耳廓狐！", "ja": "ふぇねっく！", "ko": "사막여우!", "fr": "Fennec!", "es": "Zorro Fénec!", "de": "Wüstenfuchs!"},
    "desert_tortoise": {"vi": "Rùa Sa Mạc!", "en": "Desert Tortoise!", "zh": "沙漠龟！", "ja": "りくがめ！", "ko": "사막거북!", "fr": "Tortue du Désert!", "es": "Tortuga del Desierto!", "de": "Wüstenschildkröte!"},
    "scarab": {"vi": "Bọ Hung Vàng!", "en": "Golden Scarab!", "zh": "金龟子！", "ja": "こがねむし！", "ko": "황금 풍뎅이!", "fr": "Scarabée Doré!", "es": "Escarabajo Dorado!", "de": "Goldkäfer!"},
    "sand_gecko": {"vi": "Tắc Kè Cát!", "en": "Sand Gecko!", "zh": "沙漠壁虎！", "ja": "すなやもり！", "ko": "사막 도마뱀!", "fr": "Gecko des Sables!", "es": "Geco de Arena!", "de": "Wüstengecko!"},
    "camel": {"vi": "Lạc Đà Con!", "en": "Baby Camel!", "zh": "小骆驼！", "ja": "らくだのこ！", "ko": "아기 낙타!", "fr": "Chamelon!", "es": "Camellito!", "de": "Kamelbaby!"},
    "desert_owl": {"vi": "Cú Sa Mạc!", "en": "Desert Owl!", "zh": "沙漠猫头鹰！", "ja": "さばくふくろう！", "ko": "사막 올빼미!", "fr": "Chouette du Désert!", "es": "Búho del Desierto!", "de": "Wüsteneule!"},
    "desert_celebrate": {"vi": "Hoan hô, ốc đảo sa mạc đầy sao sáng", "en": "Hooray! The desert oasis is glowing!", "zh": "太棒啦，沙漠绿洲亮起来啦！", "ja": "やったね！オアシスがひかったよ！", "ko": "와아, 사막 오아시스가 빛나요!", "fr": "Bravo ! L'oasis brille !", "es": "¡Bravo! ¡El oasis brilla!", "de": "Hurra! Die Oase leuchtet!"},

    # === Màn 9: Đầm Lầy Hoa Sen ===
    "cricket": {"vi": "Dế Mèn!", "en": "Meadow Cricket!", "zh": "小蟋蟀！", "ja": "こおろぎ！", "ko": "귀뚜라미!", "fr": "Grillon!", "es": "Grillo!", "de": "Grille!"},
    "otter": {"vi": "Rái Cá!", "en": "River Otter!", "zh": "小水獭！", "ja": "かわうそ！", "ko": "수달!", "fr": "Loutre!", "es": "Nutria!", "de": "Fischotter!"},
    "mallard": {"vi": "Vịt Trời!", "en": "Mallard Duck!", "zh": "绿头鸭！", "ja": "まがも！", "ko": "청둥오리!", "fr": "Canard Colvert!", "es": "Pato Silvestre!", "de": "Stockente!"},
    "koi": {"vi": "Cá Chép Koi!", "en": "Koi Fish!", "zh": "锦鲤！", "ja": "にしきごい！", "ko": "비단잉어!", "fr": "Carpe Koï!", "es": "Pez Koi!", "de": "Koi-Karpfen!"},
    "dragonfly": {"vi": "Chuồn Chuồn!", "en": "Dragonfly!", "zh": "小蜻蜓！", "ja": "とんぼ！", "ko": "잠자리!", "fr": "Libellule!", "es": "Libélula!", "de": "Libelle!"},
    "egret": {"vi": "Cò Trắng!", "en": "White Egret!", "zh": "小白鹭！", "ja": "しらさぎ！", "ko": "백로!", "fr": "Aigrette!", "es": "Garza Blanca!", "de": "Silberreiher!"},
    "lotus_celebrate": {"vi": "Đẹp quá, đầm hoa sen sáng lung linh rồi", "en": "Lovely! The lotus pond is glowing!", "zh": "好美呀，荷花池闪亮啦！", "ja": "きれい！はすのいけがひかったよ！", "ko": "예뻐요, 연꽃 연못이 빛나요!", "fr": "Joli ! L'étang aux lotus brille !", "es": "¡Lindo! ¡El estanque de lotos brilla!", "de": "Schön! Der Lotusteich leuchtet!"},

    # === Màn 10: Vương Quốc Khủng Long ===
    "trex_cub": {"vi": "Khủng Long T-Rex!", "en": "Baby T-Rex!", "zh": "小霸王龙！", "ja": "てぃらのざうるす！", "ko": "아기 티렉스!", "fr": "Bébé T-Rex!", "es": "T-Rex Bebé!", "de": "Baby T-Rex!"},
    "triceratops": {"vi": "Khủng Long 3 Sừng!", "en": "Triceratops!", "zh": "小三角龙！", "ja": "とりけらとぷす！", "ko": "트리케라톱스!", "fr": "Tricératops!", "es": "Triceratops!", "de": "Triceratops!"},
    "stegosaurus": {"vi": "Khủng Long Gai!", "en": "Stegosaurus!", "zh": "小剑龙！", "ja": "すてござうるす！", "ko": "스테고사우루스!", "fr": "Stégosaure!", "es": "Estegosaurio!", "de": "Stegosaurus!"},
    "ancient_turtle": {"vi": "Rùa Cổ Đại!", "en": "Ancient Turtle!", "zh": "远古巨龟！", "ja": "こだいがめ！", "ko": "고대 거북!", "fr": "Tortue Ancienne!", "es": "Tortuga Antigua!", "de": "Urzeit-Schildkröte!"},
    "brachiosaurus": {"vi": "Khủng Long Cổ Dài!", "en": "Brachiosaurus!", "zh": "小腕龙！", "ja": "ぶらきおざうるす！", "ko": "브라키오사우루스!", "fr": "Brachiosaure!", "es": "Braquiosaurio!", "de": "Brachiosaurus!"},
    "pterodactyl": {"vi": "Thằn Lằn Bay!", "en": "Pterodactyl!", "zh": "小翼龙！", "ja": "プテロダクティルス！", "ko": "익룡!", "fr": "Ptérodactyle!", "es": "Pterodáctilo!", "de": "Flugsaurier!"},
    "dino_celebrate": {"vi": "Hoan hô, vương quốc khủng long rực sáng rồi", "en": "Hooray! Dino valley is glowing!", "zh": "太棒啦，恐龙山谷亮起来啦！", "ja": "やったね！きょうりゅうのたにがひかったよ！", "ko": "와아, 공룡 왕국이 빛나요!", "fr": "Bravo ! La vallée des dinos brille !", "es": "¡Bravo! ¡El valle de dinos brilla!", "de": "Hurra! Das Dinotal leuchtet!"},

    # === Màn 11: Thung Lũng Tre Xanh ===
    "giant_panda": {"vi": "Gấu Trúc Lớn!", "en": "Giant Panda!", "zh": "大熊猫！", "ja": "ぱんだ！", "ko": "대왕판다!", "fr": "Panda Géant!", "es": "Oso Panda!", "de": "Großer Panda!"},
    "tanuki": {"vi": "Gấu Mèo Tanuki!", "en": "Tanuki!", "zh": "貉宝宝！", "ja": "たぬき！", "ko": "너구리!", "fr": "Tanuki!", "es": "Tanuki!", "de": "Marderhund!"},
    "snow_monkey": {"vi": "Khỉ Tuyết!", "en": "Snow Monkey!", "zh": "日本雪猴！", "ja": "にほんざる！", "ko": "일본원숭이!", "fr": "Macaque Japonais!", "es": "Mono de Nieve!", "de": "Schneeaffe!"},
    "goldfish": {"vi": "Cá Vàng!", "en": "Goldfish!", "zh": "小金鱼！", "ja": "きんぎょ！", "ko": "금붕어!", "fr": "Poisson Rouge!", "es": "Pez Dorado!", "de": "Goldfisch!"},
    "red_crane": {"vi": "Sếu Đầu Đỏ!", "en": "Red Crane!", "zh": "丹顶鹤！", "ja": "たんちょう！", "ko": "두루미!", "fr": "Grue du Japon!", "es": "Grulla Roja!", "de": "Mandschurenkranich!"},
    "blue_firefly": {"vi": "Đom Đóm Lam!", "en": "Blue Firefly!", "zh": "蓝萤火虫！", "ja": "あおいほたる！", "ko": "파란 반딧불이!", "fr": "Luciole Bleue!", "es": "Luciérnaga Azul!", "de": "Blaues Glühwürmchen!"},
    "bamboo_celebrate": {"vi": "Tuyệt vời, thung lũng tre xanh lấp lánh rồi", "en": "Wonderful! Bamboo valley is glowing!", "zh": "太美啦，竹林山谷闪闪发光啦！", "ja": "すてき！たけのたにがひかったよ！", "ko": "멋져요, 대나무 계곡이 빛나요!", "fr": "Merveilleux ! La vallée de bambou brille !", "es": "¡Maravilloso! ¡El valle de bambú brilla!", "de": "Wunderbar! Das Bambustal leuchtet!"},

    # === Màn 12: Khu Vườn Trên Mây (Grand Finale!) ===
    "unicorn": {"vi": "Kỳ Lân Con!", "en": "Baby Unicorn!", "zh": "小独角兽！", "ja": "ゆにこーん！", "ko": "아기 유니콘!", "fr": "Petite Licorne!", "es": "Unicornio Bebé!", "de": "Baby-Einhorn!"},
    "cloud_sheep": {"vi": "Cừu Mây!", "en": "Cloud Sheep!", "zh": "云朵羊！", "ja": "くもひつじ！", "ko": "구름 양!", "fr": "Mouton Nuage!", "es": "Oveja Nube!", "de": "Wolkenschaf!"},
    "star_dragon": {"vi": "Rồng Sao Tí Hon!", "en": "Star Dragon!", "zh": "星星小龙！", "ja": "ほしのどらごん！", "ko": "별빛 아기용!", "fr": "Petit Dragon Étoile!", "es": "Dragón Estrella!", "de": "Sternendrache!"},
    "phoenix": {"vi": "Chim Phượng Hoàng!", "en": "Baby Phoenix!", "zh": "小凤凰！", "ja": "ふぇにっくす！", "ko": "아기 불사조!", "fr": "Bébé Phénix!", "es": "Fénix Bebé!", "de": "Baby-Phönix!"},
    "silver_squirrel": {"vi": "Sóc Cánh Bạc!", "en": "Silver Squirrel!", "zh": "银翼飞鼠！", "ja": "ぎんのももんが！", "ko": "은빛 날다람쥐!", "fr": "Écureuil Volant!", "es": "Ardilla Voladora!", "de": "Flughörnchen!"},
    "sky_whale": {"vi": "Cá Voi Bay!", "en": "Sky Whale!", "zh": "飞天鲸鱼！", "ja": "そらのくじら！", "ko": "하늘 고래!", "fr": "Baleine du Ciel!", "es": "Ballena del Cielo!", "de": "Himmelswal!"},
    "cloud_celebrate": {"vi": "Kỳ diệu quá, khu vườn trên mây rực rỡ ánh sao rồi", "en": "Magical! The cloud kingdom is sparkling!", "zh": "太神奇啦，云端王国闪耀着星光！", "ja": "ふしぎ！くものおうこくがひかったよ！", "ko": "환상적이에요, 구름 왕국이 반짝여요!", "fr": "Magique ! Le royaume des nuages brille !", "es": "¡Mágico! ¡El reino de las nubes brilla!", "de": "Magisch! Das Wolkenreich leuchtet!"},
}


async def synth(
    sem: asyncio.Semaphore, text: str, lang: str, destination: Path,
) -> bool:
    voice, rate, pitch = VOICE_PROFILES[lang]
    clean = text.rstrip("!！.")
    # A failed attempt must never replace an existing pronunciation.
    temporary = destination.with_suffix(".tmp")
    destination.parent.mkdir(parents=True, exist_ok=True)
    async with sem:
        for attempt, variant in enumerate((text, clean, f"{clean}."), start=1):
            try:
                await edge_tts.Communicate(
                    text=variant, voice=voice, rate=rate, pitch=pitch,
                ).save(str(temporary))
                if temporary.stat().st_size <= 1500:
                    raise ValueError("Audio response is too short")
                temporary.replace(destination)
                return True
            except Exception as error:
                print(f"Retry {attempt}: {lang}/{destination.name}: {error}", flush=True)
                await asyncio.sleep(attempt)
            finally:
                temporary.unlink(missing_ok=True)
    return False


async def main() -> None:
    hints_path = Path(__file__).resolve().parents[1] / "src/data/discoveryHints.json"
    hints = json.loads(hints_path.read_text(encoding="utf-8"))
    clips = {**CLIPS, **{key: {"vi": text} for key, text in hints.items()}}
    parser = argparse.ArgumentParser(description="Generate pronunciation MP3s")
    parser.add_argument("--language", action="append", choices=VOICE_PROFILES)
    parser.add_argument("--clip", action="append", choices=clips)
    parser.add_argument("--force", action="store_true", help="Regenerate selected clips")
    parser.add_argument("--output", type=Path, default=Path(OUT_ROOT))
    args = parser.parse_args()

    jobs = []
    for clip_id in dict.fromkeys(args.clip or clips):
        translations = clips[clip_id]
        for lang, text in translations.items():
            if args.language and lang not in args.language:
                continue
            destination = args.output / lang / f"{clip_id}.mp3"
            if args.force or not destination.is_file() or destination.stat().st_size <= 1500:
                if lang == "zh" and not clip_id.endswith("celebrate"):
                    text = text.rstrip("！") + "。"
                jobs.append((text, lang, destination))

    sem = asyncio.Semaphore(3)
    results = await asyncio.gather(*(synth(sem, *job) for job in jobs))
    missing = [str(job[2]) for job, ok in zip(jobs, results) if not ok]
    if missing:
        raise RuntimeError(f"Failed to generate {len(missing)} clips: {missing}")
    print(f"Generated {len(jobs)} pronunciation clips.")


if __name__ == "__main__":
    asyncio.run(main())
