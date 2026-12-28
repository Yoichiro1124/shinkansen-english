// 乗り換え案内 (2026年12月時点。バス、新幹線どうしの直通、運休中・バス代行の区間は入れていない)
// 路線: 名前: [かな, 英語, 読み上げ]  英語の | より前は日本語の声で読む (= で始まるものは全部英語の声)
const RL = {};
`東北新幹線;とうほくしんかんせん;Tohoku|Shinkansen
東海道新幹線;とうかいどうしんかんせん;Tokaido|Shinkansen
山陽新幹線;さんようしんかんせん;Sanyo|Shinkansen
九州新幹線;きゅうしゅうしんかんせん;Kyushu|Shinkansen
上越新幹線;じょうえつしんかんせん;Joetsu|Shinkansen
北陸新幹線;ほくりくしんかんせん;Hokuriku|Shinkansen
秋田新幹線;あきたしんかんせん;Akita|Shinkansen
山形新幹線;やまがたしんかんせん;Yamagata|Shinkansen
山手線;やまのてせん;Yamanote|Line;ヤマノテ線
京浜東北線;けいひんとうほくせん;Keihin-Tohoku|Line
中央線;ちゅうおうせん;Chuo|Line
東海道線;とうかいどうせん;Tokaido|Line
横須賀線;よこすかせん;Yokosuka|Line
総武線;そうぶせん;Sobu|Line
京葉線;けいようせん;Keiyo|Line
地下鉄丸ノ内線;ちかてつ まるのうちせん;Marunouchi|Subway Line;地下鉄マルノウチ線
京急線;けいきゅうせん;Keikyu|Line;ケイキュウ線
横浜線;よこはません;Yokohama|Line
地下鉄ブルーライン;ちかてつ ブルーライン;=Blue Line subway
東急線;とうきゅうせん;Tokyu|Line
相鉄線;そうてつせん;Sotetsu|Line;ソウテツ線
小田急線;おだきゅうせん;Odakyu|Line
箱根登山線;はこねとざんせん;Hakone Tozan|Line
大雄山線;だいゆうざんせん;Daiyuzan|Line;ダイユウザン線
伊東線;いとうせん;Ito|Line
伊豆箱根鉄道;いずはこねてつどう;Izuhakone|Railway
天竜浜名湖鉄道;てんりゅうはまなこてつどう;Tenryu Hamanako|Railroad
飯田線;いいだせん;Iida|Line
名鉄線;めいてつせん;Meitetsu|Line;メイテツ線
関西線;かんさいせん;Kansai|Line
近鉄線;きんてつせん;Kintetsu|Line
地下鉄線;ちかてつせん;=subway
あおなみ線;あおなみせん;Aonami|Line
北陸線;ほくりくせん;Hokuriku|Line
近江鉄道;おうみてつどう;Ohmi|Railway;オウミ鉄道
山陰線;さんいんせん;San-in|Line
湖西線;こせいせん;Kosei|Line;コセイ線
奈良線;ならせん;Nara|Line
おおさか東線;おおさかひがしせん;Osaka Higashi|Line;大阪ヒガシ線
地下鉄御堂筋線;ちかてつ みどうすじせん;Midosuji|Subway Line;地下鉄ミドウスジ線
山陽線;さんようせん;Sanyo|Line
播但線;ばんたんせん;Bantan|Line;バンタン線
姫新線;きしんせん;Kishin|Line;キシン線
山陽電車;さんようでんしゃ;Sanyo Electric|Railway
赤穂線;あこうせん;Ako|Line;アコウ線
瀬戸大橋線;せとおおはしせん;Seto-Ohashi|Line
伯備線;はくびせん;Hakubi|Line;ハクビ線
津山線;つやません;Tsuyama|Line
桃太郎線;ももたろうせん;Momotaro|Line
福塩線;ふくえんせん;Fukuen|Line;フクエン線
呉線;くれせん;Kure|Line;クレ線
芸備線;げいびせん;Geibi|Line;ゲイビ線
可部線;かべせん;Kabe|Line;カベ線
広島電鉄;ひろしまでんてつ;Hiroden|streetcar
錦川鉄道;にしきがわてつどう;Nishikigawa|Railway;ニシキガワ鉄道
岩徳線;がんとくせん;Gantoku|Line;ガントク線
山口線;やまぐちせん;Yamaguchi|Line
宇部線;うべせん;Ube|Line;ウベ線
鹿児島線;かごしません;Kagoshima|Line
日豊線;にっぽうせん;Nippo|Line;ニッポウ線
日田彦山線;ひたひこさんせん;Hitahikosan|Line;ヒタヒコサン線
北九州モノレール;きたきゅうしゅうモノレール;Kitakyushu|Monorail
福北ゆたか線;ふくほくゆたかせん;Fukuhoku Yutaka|Line;フクホクユタカ線
長崎線;ながさきせん;Nagasaki|Line
久大線;きゅうだいせん;Kyudai|Line;キュウダイ線
豊肥線;ほうひせん;Hohi|Line;ホウヒ線
三角線;みすみせん;Misumi|Line;ミスミ線
市電;しでん;=city tram
肥薩おれんじ鉄道;ひさつおれんじてつどう;Hisatsu Orange|Railway;ヒサツ オレンジ鉄道
指宿枕崎線;いぶすきまくらざきせん;Ibusuki-Makurazaki|Line;イブスキマクラザキ線
宇都宮線;うつのみやせん;Utsunomiya|Line
高崎線;たかさきせん;Takasaki|Line
常磐線;じょうばんせん;Joban|Line
地下鉄銀座線;ちかてつ ぎんざせん;Ginza|Subway Line
地下鉄日比谷線;ちかてつ ひびやせん;Hibiya|Subway Line
京成線;けいせいせん;Keisei|Line;ケイセイ線
埼京線;さいきょうせん;Saikyo|Line;サイキョウ線
川越線;かわごえせん;Kawagoe|Line
東武線;とうぶせん;Tobu|Line
ニューシャトル;ニューシャトル;=New Shuttle
両毛線;りょうもうせん;Ryomo|Line;リョウモウ線
水戸線;みとせん;Mito|Line
日光線;にっこうせん;Nikko|Line
宇都宮ライトレール;うつのみやライトレール;Utsunomiya|Light Rail
東北線;とうほくせん;Tohoku|Line
磐越西線;ばんえつさいせん;Ban-etsu West|Line;バンエツサイ線
磐越東線;ばんえつとうせん;Ban-etsu East|Line;バンエツトウ線
水郡線;すいぐんせん;Suigun|Line;スイグン線
阿武隈急行線;あぶくまきゅうこうせん;Abukuma Express|Line;アブクマ急行線
飯坂線;いいざかせん;Iizaka|Line;イイザカ線
仙山線;せんざんせん;Senzan|Line;センザン線
仙石線;せんせきせん;Senseki|Line;センセキ線
仙台空港アクセス線;せんだいくうこうアクセスせん;Sendai Airport Access|Line
陸羽東線;りくうとうせん;Rikuu East|Line;リクウトウ線
陸羽西線;りくうさいせん;Rikuu West|Line;リクウサイ線
大船渡線;おおふなとせん;Ofunato|Line;オオフナト線
北上線;きたかみせん;Kitakami|Line;キタカミ線
釜石線;かまいしせん;Kamaishi|Line;カマイシ線
田沢湖線;たざわこせん;Tazawako|Line
山田線;やまだせん;Yamada|Line
いわて銀河鉄道;いわてぎんがてつどう;IGR Iwate Galaxy|Railway;イワテ銀河鉄道
八戸線;はちのへせん;Hachinohe|Line;ハチノヘ線
青い森鉄道;あおいもりてつどう;Aoimori|Railway
奥羽線;おううせん;Ou|Line;オウウ線
函館線;はこだてせん;Hakodate|Line;ハコダテ線
秋田内陸線;あきたないりくせん;Akita Nairiku|Line
羽越線;うえつせん;Uetsu|Line;ウエツ線
男鹿線;おがせん;Oga|Line;オガ線
山形線;やまがたせん;Yamagata|Line
米坂線;よねさかせん;Yonesaka|Line;ヨネサカ線
フラワー長井線;フラワーながいせん;Flower Nagai|Line;フラワーナガイ線
左沢線;あてらざわせん;Aterazawa|Line;アテラザワ線
秩父鉄道;ちちぶてつどう;Chichibu|Railway
上越線;じょうえつせん;Joetsu|Line
信越線;しんえつせん;Shin-etsu|Line
八高線;はちこうせん;Hachiko|Line;ハチコウ線
吾妻線;あがつません;Agatsuma|Line;アガツマ線
上信電鉄;じょうしんでんてつ;Joshin|Railway;ジョウシン電鉄
ほくほく線;ほくほくせん;Hokuhoku|Line;ホクホク線
弥彦線;やひこせん;Yahiko|Line;ヤヒコ線
白新線;はくしんせん;Hakushin|Line;ハクシン線
越後線;えちごせん;Echigo|Line
しなの鉄道;しなのてつどう;Shinano|Railway
小海線;こうみせん;Koumi|Line;コウミ線
上田電鉄;うえだでんてつ;Ueda|Railway
篠ノ井線;しののいせん;Shinonoi|Line;シノノイ線
飯山線;いいやません;Iiyama|Line;イイヤマ線
長野電鉄;ながのでんてつ;Nagano Electric|Railway
えちごトキめき鉄道;えちごトキめきてつどう;Echigo Tokimeki|Railway;エチゴトキメキ鉄道
大糸線;おおいとせん;Oito|Line;オオイト線
富山地方鉄道;とやまちほうてつどう;Toyama Chiho|Railway
あいの風とやま鉄道;あいのかぜとやまてつどう;Ainokaze Toyama|Railway;アイノカゼ富山鉄道
高山線;たかやません;Takayama|Line
城端線;じょうはなせん;Johana|Line;ジョウハナ線
IRいしかわ鉄道;アイアールいしかわてつどう;IR Ishikawa|Railway;アイアール石川鉄道
七尾線;ななおせん;Nanao|Line;ナナオ線
北陸鉄道;ほくりくてつどう;Hokuriku|Railroad
ハピラインふくい;ハピラインふくい;Hapi-line Fukui|;ハピライン福井
越美北線;えつみほくせん;Etsumi-Hoku|Line;エツミホク線
えちぜん鉄道;えちぜんてつどう;Echizen|Railway
福井鉄道;ふくいてつどう;Fukui|Railway
小浜線;おばません;Obama|Line;オバマ線
特急サンダーバード;とっきゅう サンダーバード;=limited express Thunderbird
特急しらさぎ;とっきゅう しらさぎ;Shirasagi|limited express;特急シラサギ`.split('\n').forEach(l=>{const[k,a,e,y]=l.split(';');RL[k]=[a,e,y||k]});
// 駅: 路線 (主なものから順に)。@の後ろは、その路線番号(0-3)または列車に乗っているときだけ案内する
const NR = {};
`東京:東北新幹線@0 上越新幹線@0 北陸新幹線@0 東海道新幹線@2,3 山手線 中央線 京浜東北線 東海道線 横須賀線 総武線 京葉線 地下鉄丸ノ内線
品川:山手線 京浜東北線 東海道線 横須賀線 京急線
新横浜:横浜線 地下鉄ブルーライン 東急線 相鉄線
小田原:東海道線 小田急線 箱根登山線 大雄山線
熱海:東海道線 伊東線
三島:東海道線 伊豆箱根鉄道
静岡:東海道線
掛川:東海道線 天竜浜名湖鉄道
浜松:東海道線
豊橋:東海道線 飯田線 名鉄線
三河安城:東海道線
名古屋:東海道線 中央線 関西線 名鉄線 近鉄線 地下鉄線 あおなみ線
岐阜羽島:名鉄線
米原:東海道線 北陸線 近江鉄道
京都:東海道線 山陰線 湖西線 奈良線 近鉄線 地下鉄線
新大阪:東海道新幹線@1 東海道線 おおさか東線 地下鉄御堂筋線
新神戸:地下鉄線
西明石:山陽線
姫路:山陽線 播但線 姫新線 山陽電車
相生:山陽線 赤穂線
岡山:山陽線 瀬戸大橋線 伯備線 津山線 桃太郎線
新倉敷:山陽線
福山:山陽線 福塩線
三原:山陽線 呉線
広島:山陽線 呉線 芸備線 可部線 広島電鉄
新岩国:錦川鉄道
徳山:山陽線 岩徳線
新山口:山陽線 山口線 宇部線
厚狭:山陽線
新下関:山陽線
小倉:鹿児島線 日豊線 日田彦山線 北九州モノレール
博多:九州新幹線@0 山陽新幹線@tsubame 鹿児島線 福北ゆたか線 地下鉄線
新鳥栖:長崎線
久留米:鹿児島線 久大線
筑後船小屋:鹿児島線
熊本:鹿児島線 豊肥線 三角線 市電
新八代:鹿児島線
新水俣:肥薩おれんじ鉄道
出水:肥薩おれんじ鉄道
川内:鹿児島線 肥薩おれんじ鉄道
鹿児島中央:鹿児島線 指宿枕崎線 日豊線 市電
上野:山手線 京浜東北線 宇都宮線 高崎線 常磐線 地下鉄銀座線 地下鉄日比谷線 京成線
大宮:上越新幹線@2 北陸新幹線@2 東北新幹線@3 京浜東北線 埼京線 川越線 宇都宮線 高崎線 東武線 ニューシャトル
小山:宇都宮線 両毛線 水戸線
宇都宮:宇都宮線 日光線 宇都宮ライトレール
那須塩原:宇都宮線
新白河:東北線
郡山:東北線 磐越西線 磐越東線 水郡線
福島:山形新幹線@yamabiko 東北新幹線@tsubasa 東北線 阿武隈急行線 飯坂線
仙台:東北線 仙山線 仙石線 常磐線 仙台空港アクセス線 地下鉄線
古川:陸羽東線
一ノ関:東北線 大船渡線
北上:東北線 北上線
新花巻:釜石線
盛岡:秋田新幹線@hayabusa,yamabiko 東北新幹線@komachi 東北線 田沢湖線 山田線 いわて銀河鉄道
八戸:八戸線 青い森鉄道
新青森:奥羽線
新函館北斗:函館線
田沢湖:田沢湖線
角館:田沢湖線 秋田内陸線
大曲:奥羽線 田沢湖線
秋田:奥羽線 羽越線 男鹿線
米沢:山形線 米坂線
高畠:山形線
赤湯:山形線 フラワー長井線
かみのやま温泉:山形線
山形:山形線 仙山線 左沢線
天童:山形線
さくらんぼ東根:山形線
村山:山形線
大石田:山形線
新庄:奥羽線 陸羽西線
熊谷:高崎線 秩父鉄道
高崎:上越新幹線@asama,hakutaka 北陸新幹線@toki,tanigawa 高崎線 両毛線 上越線 信越線 八高線 吾妻線 上信電鉄
越後湯沢:上越線 ほくほく線
浦佐:上越線
長岡:信越線 上越線
燕三条:弥彦線
新潟:信越線 白新線 越後線
軽井沢:しなの鉄道
佐久平:小海線
上田:しなの鉄道 上田電鉄
長野:信越線 篠ノ井線 飯山線 しなの鉄道 長野電鉄
飯山:飯山線
上越妙高:えちごトキめき鉄道
糸魚川:大糸線 えちごトキめき鉄道
黒部宇奈月温泉:富山地方鉄道
富山:あいの風とやま鉄道 高山線 富山地方鉄道
新高岡:城端線
金沢:IRいしかわ鉄道 七尾線 北陸鉄道
小松:IRいしかわ鉄道
加賀温泉:IRいしかわ鉄道
芦原温泉:ハピラインふくい
福井:ハピラインふくい 越美北線 えちぜん鉄道 福井鉄道
敦賀:特急サンダーバード 特急しらさぎ 北陸線 小浜線 ハピラインふくい`.split('\n').forEach(l=>{const[s,x]=l.split(':');NR[s]=x.split(' ').map(y=>y.split('@'))});
const norikae = (st,m) => (NR[st]||[]).filter(([,w])=>!w||w.split(',').some(x=>x==m.l||x==m.id)).map(([n])=>({k:n,ja:RL[n][0],en:RL[n][1],y:RL[n][2]}));
// 途中の駅を飛ばさない列車
const EACH = ['kodama','tsubame','nasuno','tanigawa','tsurugi','asama','toki'];
