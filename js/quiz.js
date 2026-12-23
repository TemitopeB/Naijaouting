/* NaijaOuting quiz: loaded by /events/ only when someone opens the quiz (see quizWait there). */
/* ---------- quiz ---------- */
/* Question bank: category|difficulty(1-3)|question|answer|wrong~wrong~wrong|explanation. Current-affairs items checked against news reports up to 2 Nov 2026. */
const QASOF="2 Nov 2026";
const QTXT=`now|1|INEC has moved Nigeria's 2027 presidential and National Assembly elections to which date?|Saturday 16 January 2027|Saturday 20 February 2027~Saturday 6 February 2027~Saturday 27 February 2027|INEC revised the timetable in February 2026 after the Electoral Act 2026 was passed. The original date was 20 February 2027.
now|2|On which date are the 2027 governorship and State House of Assembly elections now scheduled?|Saturday 6 February 2027|Saturday 6 March 2027~Saturday 16 January 2027~Saturday 13 March 2027|Under INEC's revised timetable, governorship and state assembly polls hold three weeks after the presidential election.
now|1|Who is the chairman of the Independent National Electoral Commission (INEC)?|Prof. Joash Amupitan|Prof. Mahmood Yakubu~Prof. Attahiru Jega~Prof. Maurice Iwu|Prof. Joash Ojo Amupitan, a law professor, took over from Mahmood Yakubu in 2025 and will run the 2027 elections.
now|2|How many presidential candidates are on INEC's final list for the 2027 election?|18|12~24~9|INEC published the final list of 18 presidential candidates from 18 parties in September 2026. Two of them are women.
now|2|Which law will govern the conduct of the 2027 general elections?|Electoral Act 2026|Electoral Act 2022~Electoral Act 2010~Electoral Act 2015|The Electoral Act 2022 was repealed and replaced by the Electoral Act 2026, which led INEC to revise its timetable.
now|2|In November 2025, which country beat Nigeria on penalties in the African play-off final for the 2026 World Cup?|DR Congo|Cameroon~Ghana~South Africa|The match in Rabat ended 1-1 and DR Congo won the shoot-out, ending Nigeria's hopes of reaching the 2026 World Cup.
now|1|Where did the Super Eagles finish at AFCON 2025 in Morocco?|Third place|Champions~Runners-up~Quarter-finals|Nigeria lost the semi-final to hosts Morocco on penalties, then beat Egypt on penalties in January 2026 to take bronze.
now|2|Which country did Nigeria beat 2-0 in the AFCON 2025 quarter-final?|Algeria|Egypt~Senegal~Côte d'Ivoire|The Super Eagles beat Algeria 2-0 in Marrakech before losing the semi-final to Morocco on penalties.
now|2|In 2026 the Flamingos reached the FIFA U-17 Women's World Cup semi-finals. Whom did they beat 1-0 in the quarter-final?|Venezuela|Spain~Japan~USA|The 1-0 win over Venezuela set up a semi-final against Brazil.
now|2|In November 2026 CAF appointed a Nigerian as its new General Secretary. Who?|Samson Adamu|Amaju Pinnick~Ibrahim Gusau~Mohammed Sanusi|Samson Adamu, a long-serving football administrator, became CAF's General Secretary in November 2026.
now|1|Which city hosts the CAF Awards 2026 on 7 December?|Lagos|Rabat~Abuja~Cairo|The ceremony is at the Wole Soyinka Centre for Culture and Creative Arts (National Theatre), Iganmu.
now|1|Which Nigerian star headlined the halftime show at the NFL game in Paris in 2026?|Burna Boy|Wizkid~Davido~Rema|Burna Boy performed at halftime of the NFL's game in Paris in November 2026.
now|3|Roughly where did the naira close October 2026 against the US dollar?|About ₦1,346/$|About ₦946/$~About ₦1,046/$~About ₦1,746/$|Nairametrics reported the naira gave up three months of gains to close October at about ₦1,346/$.
now|2|In January 2025 Nigeria became a partner country of which group?|BRICS|G20~ASEAN~European Union|Nigeria joined BRICS as a partner country in January 2025, alongside countries such as Malaysia and Thailand.
now|2|Under the 2025 tax reform laws, the Federal Inland Revenue Service (FIRS) was renamed what?|Nigeria Revenue Service|National Tax Authority~Federal Revenue Commission~Nigeria Customs and Tax Service|The tax reform acts signed in 2025 created the Nigeria Revenue Service. The new tax laws took effect in January 2026.
now|2|What new national minimum wage did Nigeria approve in July 2024?|₦70,000 a month|₦30,000 a month~₦50,000 a month~₦100,000 a month|President Tinubu signed the new minimum wage of ₦70,000, up from ₦30,000.
now|2|What does NELFUND, launched in 2024, provide?|Interest-free loans for students|Grants for small businesses~Pensions for retired teachers~Loans for first-time home buyers|The Nigerian Education Loan Fund gives students interest-free loans for tuition and upkeep, repaid after they start working.
now|3|When the NBS rebased Nigeria's GDP in 2025, which year became the new base year?|2019|2010~2015~2022|The rebasing moved the base year from 2010 to 2019 and added sectors such as the digital economy.
now|1|Which national anthem did Nigeria readopt in 2024?|Nigeria, We Hail Thee|Arise, O Compatriots~One Nigeria~Great Nation|Nigeria, We Hail Thee was the anthem from 1960 to 1978 and was restored in May 2024.
now|2|Which Nigerian fintech became a unicorn (valued at over $1 billion) in October 2024?|Moniepoint|Paystack~Kuda~Piggyvest|Moniepoint's valuation passed $1 billion after a funding round that included Google's Africa Investment Fund.
now|3|Former President Muhammadu Buhari died in July 2025. Where was he buried?|Daura, Katsina State|Kaduna~Abuja~Kano|He was buried at his home in Daura, Katsina State, two days after he died in London.
now|1|Which Funke Akindele film became the first Nollywood title to earn over ₦1 billion at Nigerian cinemas?|A Tribe Called Judah|Battle on Buka Street~Omo Ghetto: The Saga~The Wedding Party|A Tribe Called Judah crossed ₦1 billion in January 2024. Her next film, Everybody Loves Jenifa, went on to earn even more.
pol|1|How many states does Nigeria have?|36|30~37~38|Nigeria has 36 states plus the Federal Capital Territory, Abuja.
pol|1|How many local government areas does Nigeria have?|774|674~768~800|The constitution lists 774 local governments, including the six area councils of the FCT.
pol|2|How many senators sit in the Nigerian Senate?|109|108~96~120|Each state elects three senators and the FCT elects one: 36 × 3 + 1 = 109.
pol|2|How many members are in the House of Representatives?|360|300~369~400|The House has 360 members elected from single-member constituencies across the country.
pol|1|What is the name of Nigeria's federal legislature?|National Assembly|National Congress~House of Parliament~Federal Council|The National Assembly has two chambers: the Senate and the House of Representatives.
pol|1|How long is a Nigerian presidential term?|Four years, renewable once|Five years, renewable once~Six years, single term~Four years, no limit|The 1999 Constitution allows a president a maximum of two four-year terms.
pol|2|What is the minimum age to run for president in Nigeria?|35|30~40~45|The Not Too Young To Run Act of 2018 lowered it from 40 to 35.
pol|1|Who is Nigeria's Vice President?|Kashim Shettima|Yemi Osinbajo~Atiku Abubakar~Namadi Sambo|Kashim Shettima, former governor of Borno State, became Vice President in May 2023.
pol|2|Who was elected President of the 10th Senate in June 2023?|Godswill Akpabio|Ahmad Lawan~Bukola Saraki~Barau Jibrin|Akpabio, a former governor of Akwa Ibom, leads the Senate. Barau Jibrin is his deputy.
pol|2|Who was elected Speaker of the House of Representatives in June 2023?|Tajudeen Abbas|Femi Gbajabiamila~Yakubu Dogara~Benjamin Kalu|Tajudeen Abbas, from Kaduna State, succeeded Femi Gbajabiamila.
pol|1|On which date did President Bola Tinubu take office?|29 May 2023|1 October 2023~12 June 2023~29 May 2022|Nigerian presidents are sworn in on 29 May, the anniversary of the 1999 return to civilian rule.
pol|2|Since 2019, Nigeria has celebrated Democracy Day on which date?|12 June|29 May~1 October~15 January|It honours the 12 June 1993 election, widely believed to have been won by MKO Abiola before it was annulled.
pol|2|Who was Nigeria's first executive president?|Shehu Shagari|Nnamdi Azikiwe~Olusegun Obasanjo~Abubakar Tafawa Balewa|Shagari took office in 1979 under the presidential system. Azikiwe was a ceremonial president in the First Republic.
pol|1|Who was Nigeria's first and only prime minister?|Abubakar Tafawa Balewa|Obafemi Awolowo~Ahmadu Bello~Nnamdi Azikiwe|Balewa led the government from 1957 until he was killed in the coup of January 1966.
pol|2|Who was Nigeria's first female Chief Justice?|Aloma Mariam Mukhtar|Kudirat Kekere-Ekun~Zainab Bulkachuwa~Ngozi Okonjo-Iweala|Mukhtar served from 2012 to 2014. Kudirat Kekere-Ekun became the second woman in the role in 2024.
pol|2|Who became the first sitting Nigerian president to lose a re-election bid?|Goodluck Jonathan|Shehu Shagari~Olusegun Obasanjo~Muhammadu Buhari|Jonathan lost to Muhammadu Buhari in 2015 and conceded, a first in Nigeria's history.
pol|1|What is the motto on Nigeria's coat of arms?|Unity and Faith, Peace and Progress|One Nation, One Destiny~Peace, Unity and Freedom~Faith and Labour|The motto has changed over the years. In 1960 it was "Unity and Freedom".
pol|2|Who designed the Nigerian flag?|Taiwo Akinkunmi|Herbert Macaulay~Ben Enwonwu~Flora Shaw|Akinkunmi, then a student in London, designed the green-white-green flag in 1959.
pol|3|Who wrote Nigeria's National Pledge?|Felicia Adebola Adeyoyin|Lillian Jean Williams~Mabel Segun~Flora Shaw|Adeyoyin wrote the pledge in 1976. Lillian Jean Williams wrote the words of "Nigeria, We Hail Thee".
pol|1|Where is the headquarters of ECOWAS?|Abuja|Accra~Lagos~Dakar|The Economic Community of West African States has its commission headquarters in Asokoro, Abuja.
pol|2|Which constitution is Nigeria governed by today?|The 1999 Constitution|The 1979 Constitution~The 1963 Constitution~The 1989 Constitution|The 1999 Constitution, amended several times, set up the Fourth Republic.
pol|2|What is the highest court in Nigeria?|The Supreme Court|The Court of Appeal~The Federal High Court~The Constitutional Court|Supreme Court decisions are final. It sits in the Three Arms Zone in Abuja.
pol|2|Which military leader created Nigeria's first 12 states in 1967?|Yakubu Gowon|Murtala Mohammed~Aguiyi-Ironsi~Ibrahim Babangida|Gowon replaced the four regions with 12 states shortly before the civil war.
pol|3|Which of these states was created in 1996?|Ekiti|Ondo~Kogi~Akwa Ibom|Ekiti, Bayelsa, Ebonyi, Gombe, Nasarawa and Zamfara were created in 1996, bringing the total to 36.
pol|2|When did Abuja officially replace Lagos as Nigeria's capital?|12 December 1991|1 October 1976~29 May 1999~1 January 1980|The decision was made in 1976 under Murtala Mohammed. The move happened under Ibrahim Babangida in 1991.
pol|1|What is the name of the presidential villa in Abuja?|Aso Rock Villa|Dodan Barracks~State House Marina~Government House|The villa sits at the foot of Aso Rock. Dodan Barracks in Lagos was the seat of military governments.
geo|1|What is the highest point in Nigeria?|Chappal Waddi|Shere Hills~Obudu Plateau~Idanre Hills|Chappal Waddi, about 2,419 m high, is on the Mambilla Plateau in Taraba State, inside Gashaka-Gumti National Park.
geo|1|At which town do the Niger and Benue rivers meet?|Lokoja|Makurdi~Onitsha~Jebba|The confluence at Lokoja, Kogi State, can be seen from Mount Patti.
geo|1|Which is the longest river in Nigeria?|River Niger|River Benue~Cross River~Sokoto River|The Niger runs about 4,180 km through West Africa and enters Nigeria from the north-west.
geo|2|Which is the largest Nigerian state by land area?|Niger|Borno~Taraba~Bauchi|Niger State covers about 76,000 km². Borno comes second.
geo|1|Which is the smallest Nigerian state by land area?|Lagos|Anambra~Abia~Imo|Lagos is the smallest state by area but one of the most populous.
geo|1|Which of these countries does NOT share a land border with Nigeria?|Ghana|Benin~Chad~Cameroon|Nigeria borders Benin, Niger, Chad and Cameroon. Ghana lies further west, beyond Togo and Benin.
geo|2|With which country does Nigeria share its longest land border?|Cameroon|Niger~Benin~Chad|The border with Cameroon runs from Lake Chad to the Bakassi peninsula on the Atlantic.
geo|2|Which Nigerian state touches Lake Chad?|Borno|Yobe~Adamawa~Jigawa|Lake Chad sits in Nigeria's far north-east, where Borno meets Niger, Chad and Cameroon.
geo|2|On which river is the Kainji Dam built?|River Niger|River Benue~Kaduna River~River Ogun|Kainji Dam in Niger State was completed in 1968 and created Kainji Lake.
geo|2|Which plateau is Nigeria's highest, known for tea and cattle?|Mambilla Plateau|Jos Plateau~Obudu Plateau~Udi Plateau|The Mambilla Plateau in Taraba State averages about 1,600 m above sea level.
geo|1|Which city is known for its cool weather because it sits on a high plateau?|Jos|Kano~Ilorin~Owerri|Jos sits at about 1,200 m on the Jos Plateau, so it is cooler than most Nigerian cities.
geo|1|What is the Harmattan?|A dry, dusty wind from the Sahara|A heavy rainy season~A sea breeze from the Atlantic~A hot spell in August|The Harmattan blows from about November to March, bringing dust, haze and cool mornings.
geo|1|Which rock appears on the ₦100 note?|Zuma Rock|Olumo Rock~Aso Rock~Idanre Hills|Zuma Rock, near Madalla in Niger State, rises about 725 m above its surroundings.
geo|1|In which state is Olumo Rock?|Ogun|Oyo~Osun~Ondo|Olumo Rock in Abeokuta sheltered the Egba people during 19th-century wars.
geo|2|In which state are the Idanre Hills?|Ondo|Ekiti~Osun~Kogi|Visitors climb more than 600 steps to reach the old town at the top.
geo|1|In which state are the Ikogosi Warm Springs, where warm and cold water meet?|Ekiti|Osun~Kwara~Ondo|At Ikogosi a warm spring and a cold spring meet, and each keeps its own temperature where they join.
geo|2|In which state are the Erin Ijesha (Olumirin) Waterfalls?|Osun|Ekiti~Ogun~Kwara|The falls have seven levels and are near Erin-Ijesha in Osun State.
geo|2|In which state is Gurara Falls?|Niger|Kaduna~Nasarawa~Kogi|Gurara Falls is about two hours from Abuja and is at its strongest in the rainy season.
geo|3|Owu Falls, often called one of the highest waterfalls in West Africa, is in which state?|Kwara|Kogi~Ekiti~Oyo|Owu Falls is near Owa-Onire in Ifelodun area of Kwara State.
geo|2|Farin Ruwa Falls, one of Nigeria's tallest waterfalls, is in which state?|Nasarawa|Plateau~Benue~Taraba|The name means "white water" in Hausa. The falls drop off the Jos Plateau.
geo|2|In which state is Oguta Lake?|Imo|Anambra~Delta~Rivers|Oguta Lake is the largest natural lake in Imo State and links to the Niger through the Orashi River.
geo|1|Which body of water lies along Nigeria's southern coast?|Gulf of Guinea|Red Sea~Indian Ocean~Mediterranean Sea|Nigeria's coast faces the Bight of Benin and the Bight of Bonny in the Gulf of Guinea.
geo|2|Roughly how long is Nigeria's coastline?|About 850 km|About 250 km~About 2,000 km~About 4,000 km|The coastline runs about 853 km from Badagry to the Bakassi peninsula.
geo|2|What kind of vegetation dominates the Niger Delta coast?|Mangrove forest|Desert scrub~Grassland savanna~Pine forest|The Niger Delta has Africa's largest mangrove forest.
geo|2|Where does the River Benue begin?|Cameroon|Chad~Niger~Benin|The Benue rises on the Adamawa Plateau in northern Cameroon before flowing west into Nigeria.
geo|3|Which state's capital is Jalingo?|Taraba|Adamawa~Gombe~Bauchi|Jalingo is the capital of Taraba State, home of the Mambilla Plateau.
tour|1|In which state is Yankari Game Reserve?|Bauchi|Plateau~Gombe~Taraba|Yankari is famous for elephants and the Wikki Warm Springs.
tour|1|The Osun-Osogbo Sacred Grove is a UNESCO World Heritage Site. In which city is it?|Osogbo|Ile-Ife~Ibadan~Ilesa|The grove was listed in 2005 and hosts the Osun-Osogbo Festival every August.
tour|2|Which was the first Nigerian site added to UNESCO's World Heritage List?|Sukur Cultural Landscape|Osun-Osogbo Sacred Grove~Kano City Walls~Yankari Game Reserve|Sukur, on a hilltop in Adamawa State, was listed in 1999. Osun-Osogbo followed in 2005.
tour|1|In which state is Obudu Mountain Resort, with its cable car?|Cross River|Plateau~Taraba~Benue|The resort sits about 1,500 m up on the Obudu Plateau near the Cameroon border.
tour|1|The "Point of No Return" slave route memorial is in which town?|Badagry|Calabar~Epe~Lekki|In Badagry, Lagos State, enslaved Africans walked to the coast to be shipped across the Atlantic.
tour|1|In which city is the Lekki Conservation Centre with its long canopy walkway?|Lagos|Calabar~Port Harcourt~Ibadan|The canopy walkway is one of the longest in Africa, about 400 m.
tour|2|Which is Nigeria's largest national park?|Gashaka-Gumti National Park|Kainji Lake National Park~Yankari National Park~Old Oyo National Park|Gashaka-Gumti spans Taraba and Adamawa and covers more than 6,000 km².
tour|2|In which state is Kajuru Castle?|Kaduna|Plateau~Kano~Niger|The European-style castle was built in the 1980s on a rocky hill south of Kaduna city.
tour|2|In which city is Tinapa Business Resort?|Calabar|Uyo~Port Harcourt~Lagos|Tinapa was built as a shopping and leisure hub next to the Calabar Free Trade Zone.
tour|2|Freedom Park in Lagos was once what?|A colonial prison|A railway station~A slave market~A military barracks|The old Broad Street Prison was turned into a memorial park and arts venue in 2010.
tour|2|In which state is the Ogbunike Cave?|Anambra|Enugu~Imo~Abia|Visitors walk barefoot into the caves, which are linked to a yearly festival.
tour|2|Gidan Makama Museum is in which city?|Kano|Zaria~Katsina~Sokoto|The museum is in a 15th-century palace building near the Emir's palace.
tour|1|In which city is the Millennium Park, the largest public park in the capital?|Abuja|Lagos~Kaduna~Enugu|Millennium Park in Maitama was designed by the Italian architect Manfredi Nicoletti.
tour|2|Where would you find the Calabar Slave History Museum?|Marina Resort, Calabar|Badagry Heritage Museum~National Museum, Lagos~Old Residency, Ibadan|The museum is at the Marina Resort on the Calabar River, where enslaved people were shipped.
tour|2|Nike Art Gallery has five floors of Nigerian art. Where is it?|Lekki, Lagos|Osogbo~Abuja~Ibadan|It was founded by the artist Nike Davies-Okundaye, who also runs galleries in Osogbo and Abuja.
tour|2|In which state is Assop Falls, a popular stop on the Jos to Abuja road?|Plateau|Kaduna~Nasarawa~Bauchi|Assop Falls is in Plateau State and is best seen in the rainy season.
tour|3|The Ngwo Pine Forest and Awhum Waterfall are in which state?|Enugu|Ebonyi~Anambra~Abia|Both are short drives from Enugu city.
tour|2|Which Nigerian bridge is the longest, at about 11.8 km?|Third Mainland Bridge|Second Niger Bridge~Carter Bridge~Eko Bridge|The Third Mainland Bridge links Lagos Island to the mainland across the Lagos Lagoon.
tour|2|Ibadan's Cocoa House, opened in 1965, is known as what?|One of the first skyscrapers in tropical Africa|Nigeria's first airport~Nigeria's first mosque~The oldest university building|It was built with revenue from cocoa exports from the Western Region.
tour|3|Bower's Tower, a lookout over the city, is in which city?|Ibadan|Abeokuta~Lagos~Ilorin|The tower stands on Oke-Are hill and gives one of the best views of Ibadan.
tour|2|Where is Nigeria's first storey building?|Badagry|Calabar~Lagos Island~Abeokuta|It was built by Church Missionary Society missionaries in Badagry in 1845.
tour|3|Which national park is known for the Cross River gorilla and drill monkeys?|Cross River National Park|Old Oyo National Park~Kamuku National Park~Chad Basin National Park|The park protects rainforest near the Cameroon border. The nearby Afi Mountain drill ranch also helps protect drills.
tour|2|The Wikki Warm Springs are inside which park?|Yankari|Kainji Lake~Gashaka-Gumti~Okomu|The spring stays at about 31 °C all year and is a favourite swimming spot in Yankari.
tour|3|Okomu National Park, home to rare forest elephants, is in which state?|Edo|Ondo~Delta~Ogun|Okomu protects one of the last blocks of rainforest in south-western Nigeria.
cul|1|Which state hosts the Argungu Fishing Festival?|Kebbi|Sokoto~Kano~Niger|In 2016 UNESCO listed the Argungu festival as intangible cultural heritage.
cul|1|Which festival in Lagos features masquerades dressed all in white?|Eyo Festival|Osun-Osogbo Festival~Ojude Oba~Egungun Festival|Eyo masquerades wear white robes and wide hats. The festival is held on special occasions on Lagos Island.
cul|1|Which city hosts the annual Calabar Carnival in December?|Calabar|Uyo~Port Harcourt~Benin City|The carnival is often called Africa's biggest street party.
cul|2|The Ofala Festival is celebrated by the Obi of which town?|Onitsha|Enugu~Owerri~Nnewi|Ofala marks the king's anniversary and is held in Onitsha, Anambra State, and other Igbo towns.
cul|2|Ojude Oba, famous for its colourful horse riders, is held in which town?|Ijebu-Ode|Abeokuta~Oyo~Ilorin|It takes place after Eid al-Adha in Ijebu-Ode, Ogun State, to honour the Awujale.
cul|1|What is a Durbar?|A horse parade honouring an emir|A wrestling contest~A boat regatta~A harvest dance|Durbars are held at Sallah in cities such as Kano, Katsina, Zaria and Bida.
cul|2|The Olojo Festival is celebrated in which town?|Ile-Ife|Osogbo~Oyo~Ede|Olojo honours Ogun and is led by the Ooni of Ife, who wears the Are crown.
cul|2|The Leboku New Yam Festival takes place in which town?|Ugep|Calabar~Ikom~Ogoja|Ugep, in Cross River State, hosts Leboku each year at harvest time.
cul|2|The Igue Festival is celebrated in which kingdom?|Benin|Oyo~Ife~Onitsha|Igue is held in Benin City in December to bless the Oba and the kingdom for the new year.
cul|1|What is a gele?|A woman's head tie|A men's cap~A wrapper skirt~A beaded necklace|The gele is tied in elaborate shapes for weddings and parties, especially among the Yoruba.
cul|1|What does "aso ebi" mean at a Nigerian party?|Matching outfits worn by guests|The gift box for the couple~The food served after the ceremony~The money sprayed on dancers|Families and friends choose a fabric so guests can dress alike as a sign of support.
cul|1|What is an owambe?|A lavish party|A type of drum~A market day~A soup|Owambe is a Yoruba word for big, lively parties with music, food and dancing.
cul|1|What is suya?|Spicy grilled meat on skewers|A rice dish~A fried bean cake~A palm wine|Suya is seasoned with yaji, a pepper and groundnut spice mix, and is popular across Nigeria.
cul|2|Afang and edikang ikong soups come from which people?|Efik and Ibibio|Hausa and Fulani~Tiv and Idoma~Urhobo and Isoko|They are signature soups of Cross River and Akwa Ibom.
cul|2|Banga soup is made mainly from what?|Palm fruit extract|Melon seeds~Okra~Groundnuts|Banga is popular among the Urhobo and other Niger Delta peoples and is often eaten with starch.
cul|2|What is abacha, also called African salad?|Shredded dried cassava|Sliced plantain~Raw cabbage~Boiled yam|Abacha is an Igbo dish mixed with palm oil, ugba and fish.
cul|1|What is zobo?|A drink made from hibiscus leaves|A millet porridge~A spicy soup~A fried snack|Zobo is a deep red drink often flavoured with ginger and pineapple.
cul|2|What is adire?|Indigo tie-dye cloth|Hand-woven silk~Beaded cloth~Printed lace|Adire is closely linked with Abeokuta in Ogun State.
cul|2|Which hand-woven cloth is worn by the Yoruba for weddings and festivals?|Aso oke|Akwete~Kente~Adinkra|Aso oke is woven in narrow strips, with Iseyin in Oyo State a well-known centre.
cul|3|Akwete cloth comes from which state?|Abia|Delta~Benue~Kogi|Akwete is a weaving town in Abia State known for its patterned cloth.
cul|3|What is nsibidi?|An ancient writing system of symbols|A masquerade~A harvest song~A type of bead|Nsibidi symbols were used by the Ejagham, Efik and Igbo peoples of south-eastern Nigeria.
cul|1|Which drum can "talk" by changing pitch when squeezed?|Gangan (dundun)|Udu~Djembe~Kakaki|The player squeezes the cords on the drum to copy the tones of the Yoruba language.
cul|2|What is an udu?|A clay pot drum|A metal gong~A wooden flute~A long trumpet|The udu comes from the Igbo and makes a deep, bubbling sound.
cul|2|Roughly how many languages are spoken in Nigeria?|More than 500|About 50~About 100~About 250|Hausa, Yoruba and Igbo are the largest, but Nigeria has more than 500 languages.
cul|1|In Nigerian slang, what does "japa" mean?|To emigrate|To eat~To dance~To argue|Japa is Yoruba for "to run away" and is now used for leaving Nigeria for life abroad.
cul|1|In Nigerian Pidgin, what does "wahala" mean?|Trouble|Food~Friend~Money|"No wahala" means no problem.
cul|2|Who became the first African to win the Nobel Prize in Literature?|Wole Soyinka|Chinua Achebe~Ben Okri~Chimamanda Ngozi Adichie|Soyinka won in 1986. The National Theatre in Lagos is now named after him.
cul|1|Who wrote Things Fall Apart?|Chinua Achebe|Wole Soyinka~Cyprian Ekwensi~Buchi Emecheta|Published in 1958, it is one of the most read African novels in the world.
cul|2|Which Chimamanda Ngozi Adichie novel is set during the Nigerian Civil War?|Half of a Yellow Sun|Americanah~Purple Hibiscus~The Famished Road|Half of a Yellow Sun won the Orange Prize in 2007.
cul|3|Which Nigerian author won the Booker Prize in 1991?|Ben Okri|Wole Soyinka~Chinua Achebe~Helon Habila|Ben Okri won for The Famished Road.
cul|2|Which mask was the emblem of FESTAC '77?|Queen Idia mask|Ife bronze head~Nok terracotta~Igbo-Ukwu pendant|The ivory mask shows Queen Idia, mother of Oba Esigie of Benin.
cul|2|FESTAC '77, the arts festival that led to the building of the National Theatre, was held in which city?|Lagos|Abuja~Ibadan~Kaduna|The Second World Black and African Festival of Arts and Culture was held in Lagos in 1977.
cul|2|In which year did British forces loot most of the Benin Bronzes?|1897|1914~1861~1960|The bronzes were taken in the British attack on Benin City. Some have been returned since 2022.
cul|2|Where were the famous Ife bronze and terracotta heads made?|Ile-Ife|Benin City~Igbo-Ukwu~Nok|The naturalistic heads were made in Ile-Ife between the 12th and 15th centuries.
cul|2|Ancient terracotta sculptures of the Nok culture were found in which present-day state?|Kaduna|Kano~Plateau~Benue|They are named after Nok, a village in southern Kaduna State.
cul|3|The ancient bronzes of Igbo-Ukwu were found in which state?|Anambra|Enugu~Imo~Delta|Discovered in 1938, they are among the oldest bronzes in West Africa.
ent|1|Which genre did Fela Kuti pioneer?|Afrobeat|Jùjú~Fuji~Highlife|Fela blended highlife, jazz, funk and Yoruba rhythms into Afrobeat in the late 1960s.
ent|2|What is the name of Fela's legendary music venue in Ikeja?|The New Afrika Shrine|Kalakuta Club~Eko Hotel Hall~Freedom Hall|His son Femi Kuti opened the New Afrika Shrine in 2000. Felabration is held there every October.
ent|2|For which album did Burna Boy win his first Grammy?|Twice as Tall|African Giant~Love, Damini~I Told Them|Twice as Tall won Best Global Music Album in 2021.
ent|2|Wizkid won a Grammy for his part in which Beyoncé song?|Brown Skin Girl|Ja Ara E~Mood~My Power|Brown Skin Girl won Best Music Video in 2021.
ent|2|Which Nigerian singer won a Grammy for the Future song "Wait for U"?|Tems|Ayra Starr~Yemi Alade~Simi|Tems won Best Melodic Rap Performance in 2023 and Best African Music Performance in 2025 for "Love Me JeJe".
ent|1|Who sings "Calm Down", the remix of which featured Selena Gomez?|Rema|Ckay~Fireboy DML~Omah Lay|It became the first song by an African artist to pass a billion streams on Spotify.
ent|1|Who released the 2023 album Timeless?|Davido|Wizkid~Burna Boy~Olamide|Timeless was nominated for Grammys and became one of Davido's biggest albums.
ent|2|Who released the album Mr Money with the Vibe in 2022?|Asake|Seyi Vibez~Zinoleesky~Kizz Daniel|Asake's debut album topped charts across Africa and made him a major star.
ent|1|Which hit made 2Baba (2Face Idibia) famous across Africa in 2004?|African Queen|Fall in Love~Ifunanya~Yori Yori|African Queen was even featured in the Hollywood film Phat Girlz.
ent|1|P-Square was a duo made up of which twins?|Peter and Paul Okoye|Taiwo and Kehinde Ajayi~Chike and Chidi Obi~Peter and Jude Okoye|Peter and Paul Okoye's hits include "Do Me" and "Chop My Money".
ent|1|Which genre is King Sunny Adé best known for?|Jùjú|Fuji~Apala~Highlife|King Sunny Adé was one of the first African artists signed to a major international label.
ent|2|Which artist is credited with creating Fuji music?|Sikiru Ayinde Barrister|Ebenezer Obey~Haruna Ishola~Kollington Ayinla|Barrister named the genre after Mount Fuji in Japan.
ent|2|What is the name of Nigeria's best-known music awards?|The Headies|AMVCA~The Futures~The Grammys Africa|The Headies began in 2006 as the Hip Hop World Awards.
ent|2|Which 1992 film is often called Nollywood's first big hit?|Living in Bondage|Glamour Girls~Rattlesnake~Osuofia in London|Its success on home video helped start the Nollywood boom.
ent|2|Which film was Nigeria's first submission to the Oscars for Best International Feature?|Lionheart|The Wedding Party~King of Boys~Anikulapo|Genevieve Nnaji's Lionheart was disqualified in 2019 because most of its dialogue was in English.
ent|1|Who plays Jenifa in the comedy series and films?|Funke Akindele|Mercy Johnson~Toyin Abraham~Bimbo Ademoye|Funke Akindele first played Jenifa in 2008.
ent|1|Which Nollywood comedian is famous as Osuofia?|Nkem Owoh|Mr Ibu~Aki~Pawpaw|Osuofia in London (2003) is one of Nollywood's best-loved comedies.
ent|2|What do the letters AMVCA stand for?|Africa Magic Viewers' Choice Awards|African Movie and Video Critics' Awards~All Media Video Creators Awards~Africa Movie Viewers' Celebrity Awards|The AMVCAs are the main awards for Nollywood film and TV.
ent|2|Who directed the crime drama King of Boys?|Kemi Adetiba|Kunle Afolayan~Genevieve Nnaji~Niyi Akinmolayan|King of Boys (2018) was followed by the Netflix series King of Boys: The Return of the King.
ent|2|Which Kunle Afolayan film, set in old Oyo, became a Netflix hit in 2022?|Anikulapo|The Figurine~October 1~Swallow|Anikulapo tells the story of a cloth trader and the bird of death, Akala.
ent|3|What is Burna Boy's real name?|Damini Ogulu|Ayodeji Balogun~David Adeleke~Divine Ikubor|Ayodeji Balogun is Wizkid, David Adeleke is Davido and Divine Ikubor is Rema.
ent|3|Which Grammy category, first awarded in 2024, recognises African music?|Best African Music Performance|Best Afrobeats Album~Best Global Dance Track~Best World Music Single|South Africa's Tyla won the first award. Tems won it in 2025.
fb|1|How many Africa Cup of Nations titles have the Super Eagles won?|3|2~4~5|Nigeria won in 1980, 1994 and 2013.
fb|1|Who scored Nigeria's first ever World Cup goal, at USA 1994?|Rashidi Yekini|Daniel Amokachi~Emmanuel Amunike~Jay-Jay Okocha|Yekini scored against Bulgaria and celebrated by holding the net.
fb|1|Nigeria's "Dream Team" won Olympic football gold in which year?|1996|1992~2000~2008|They beat Brazil in the semi-final and Argentina 3-2 in the final in Atlanta.
fb|2|Which coach won AFCON 2013 with Nigeria after also winning it as a player in 1994?|Stephen Keshi|Samson Siasia~Sunday Oliseh~Shuaibu Amodu|Keshi, "the Big Boss", captained the 1994 team and coached the 2013 champions.
fb|2|How many FIFA U-17 World Cups has Nigeria won?|5|3~4~6|The Golden Eaglets won in 1985, 1993, 2007, 2013 and 2015, a record.
fb|2|Who was named CAF African Player of the Year in 2023?|Victor Osimhen|Ademola Lookman~Mohamed Salah~Achraf Hakimi|Osimhen was the first Nigerian man to win since Nwankwo Kanu in 1999.
fb|2|Who won CAF African Player of the Year in 2024?|Ademola Lookman|Victor Osimhen~Simon Adingra~Serhou Guirassy|Lookman won after his hat-trick for Atalanta in the 2024 Europa League final.
fb|2|How many times has Asisat Oshoala been named African Women's Footballer of the Year?|6|3~4~8|Oshoala won in 2014, 2016, 2017, 2019, 2022 and 2023, a record.
fb|2|Whom did the Super Falcons beat in the final of the 2024 Women's AFCON, played in July 2025?|Morocco|South Africa~Ghana~Zambia|They came from 2-0 down to beat the hosts 3-2 in Rabat.
fb|1|Which Nigerian legend was famous for his dribbling and called "Jay-Jay"?|Austin Okocha|Nwankwo Kanu~Sunday Oliseh~Finidi George|Okocha starred for PSG and Bolton and was named BBC African Footballer of the Year twice.
fb|2|Who did the NFF appoint as Super Eagles head coach in January 2025?|Éric Chelle|Finidi George~José Peseiro~Gernot Rohr|Chelle, a Franco-Malian former Mali coach, took over after Finidi George resigned in 2024.
fb|2|In which year did Nigeria first play at the FIFA World Cup?|1994|1990~1998~1982|Nigeria topped a group with Argentina and Bulgaria at USA 1994.
fb|2|Which Nigerian club was the first to win the CAF Champions League?|Enyimba|Rangers International~Shooting Stars~Kano Pillars|Enyimba of Aba won in 2003 and again in 2004.
fb|1|In which city are Enyimba FC based?|Aba|Enugu~Owerri~Umuahia|Enyimba, "The People's Elephant", play at the Enyimba International Stadium in Aba.
fb|2|Rangers International FC are based in which city?|Enugu|Port Harcourt~Onitsha~Abakaliki|Rangers, "the Flying Antelopes", were founded in 1970.
fb|2|Shooting Stars (3SC) are based in which city?|Ibadan|Abeokuta~Ilorin~Akure|3SC play at the Lekan Salami Stadium in Ibadan.
fb|1|What is the nickname of Nigeria's senior women's football team?|Super Falcons|Super Eagles~Flamingos~Falconets|The Falconets are the U-20 team and the Flamingos the U-17 team.
fb|1|What is the nickname of Nigeria's U-17 men's team?|Golden Eaglets|Flying Eagles~Dream Team~Junior Eagles|The Flying Eagles are the U-20 team. The U-23 Olympic team is known as the Dream Team.
fb|2|Abuja's national stadium was renamed in 2019 after whom?|Moshood Abiola|Nnamdi Azikiwe~Samuel Ogbemudia~Ahmadu Bello|It is now the Moshood Abiola National Stadium.
fb|2|In which city is the Godswill Akpabio International Stadium, a regular Super Eagles home ground?|Uyo|Calabar~Port Harcourt~Asaba|The stadium in Uyo, Akwa Ibom, has hosted many World Cup and AFCON qualifiers.
fb|2|Chioma Ajunwa won Nigeria's first individual Olympic gold in which event?|Long jump|100 m~Triple jump~Shot put|She won at Atlanta 1996. She had also played for the Super Falcons.
fb|2|Tobi Amusan holds the world record in which event?|100 m hurdles|400 m hurdles~100 m~Long jump|She ran 12.12 seconds at the 2022 World Championships in Eugene.
fb|2|What is the nickname of Nigeria's women's basketball team?|D'Tigress|D'Tigers~Super Falcons~Lady Eagles|D'Tigress have won several AfroBasket titles in a row and reached the Olympic quarter-finals in 2024.
fb|3|Kamaru Usman, born in Auchi, Edo State, held which UFC title?|Welterweight|Middleweight~Lightweight~Heavyweight|"The Nigerian Nightmare" was UFC welterweight champion from 2019 to 2022.
fb|3|Nigeria won Olympic football silver in 2008. Which team beat them in the final?|Argentina|Brazil~Spain~Cameroon|Argentina, with Lionel Messi, won 1-0 in Beijing. Nigeria won bronze in 2016.
his|1|In which year did Nigeria gain independence?|1960|1957~1963~1966|Nigeria became independent from Britain on 1 October 1960 and a republic in 1963.
his|1|Who amalgamated the Northern and Southern Protectorates in 1914?|Lord Frederick Lugard|Sir Hugh Clifford~Sir John Macpherson~Sir Arthur Richards|Lugard became the first Governor-General of the amalgamated colony.
his|2|Who is credited with suggesting the name "Nigeria"?|Flora Shaw|Mary Slessor~Lord Lugard~Mungo Park|Flora Shaw, a British journalist who later married Lugard, proposed the name in 1897.
his|1|When was the Nigerian Civil War fought?|1967 to 1970|1960 to 1963~1966 to 1968~1970 to 1975|The war followed the declaration of the Republic of Biafra in May 1967.
his|2|When did Nigeria's first military coup take place?|15 January 1966|1 October 1963~29 July 1975~31 December 1983|The coup killed Prime Minister Balewa and ended the First Republic.
his|2|Who founded the Sokoto Caliphate?|Usman dan Fodio|Muhammadu Bello~Ahmadu Bello~Mai Idris Alooma|The jihad began in 1804. His son Muhammadu Bello became the first Sultan of Sokoto.
his|2|Queen Amina, the 16th-century warrior queen, ruled which kingdom?|Zazzau (Zaria)|Kano~Kanem-Bornu~Oyo|She is remembered for military campaigns and for building walls around her towns.
his|2|Moremi Ajasoro is a heroine of which city?|Ile-Ife|Oyo~Abeokuta~Benin City|Legend says Moremi let herself be captured to learn the secrets of the Igbo raiders and saved Ife.
his|2|Who led the Abeokuta Women's Union and was the first woman known to drive a car in Nigeria?|Funmilayo Ransome-Kuti|Margaret Ekpo~Gambo Sawaba~Hajia Laila Dogonyaro|She was also the mother of Fela Kuti.
his|2|The 1929 protest by women against colonial taxation is known as what?|The Aba Women's War|The Egba Uprising~The Adubi War~The Iva Valley Strike|Thousands of women in the south-east protested against plans to tax them.
his|2|Who is called "the father of Nigerian nationalism"?|Herbert Macaulay|Nnamdi Azikiwe~Obafemi Awolowo~Anthony Enahoro|Macaulay founded the Nigerian National Democratic Party in 1923.
his|2|Which leader introduced free primary education in the Western Region in 1955?|Obafemi Awolowo|Ahmadu Bello~Nnamdi Azikiwe~Samuel Akintola|Awolowo was Premier of the Western Region from 1954 to 1959.
his|2|Ahmadu Bello was known by which title?|Sardauna of Sokoto|Emir of Kano~Sultan of Sokoto~Shehu of Borno|He was Premier of the Northern Region and was killed in the 1966 coup.
his|1|What was Nigeria's first university?|University College, Ibadan|University of Lagos~University of Nigeria, Nsukka~Ahmadu Bello University|It opened in 1948 as a college of the University of London and became the University of Ibadan in 1962.
his|2|Africa's first television station began broadcasting in which Nigerian city in 1959?|Ibadan|Lagos~Kaduna~Enugu|Western Nigeria Television (WNTV) started in Ibadan in October 1959.
his|2|In which year was Lagos annexed by Britain as a colony?|1861|1914~1900~1885|The annexation of Lagos began British colonial rule in what became Nigeria.
his|2|Where did commercial quantities of crude oil first get discovered in Nigeria, in 1956?|Oloibiri|Bonny~Warri~Port Harcourt|Oloibiri is in present-day Bayelsa State. Exports began in 1958.
his|2|The Scottish explorer Mungo Park died in 1806 on which river?|River Niger|River Benue~Cross River~River Ogun|He drowned at the Bussa rapids while exploring the course of the Niger.
his|2|Which head of state was assassinated in a failed coup in February 1976?|Murtala Mohammed|Aguiyi-Ironsi~Yakubu Gowon~Sani Abacha|Lagos's international airport is named after him.
his|2|In which year did Nigeria return to civilian rule and begin the Fourth Republic?|1999|1993~1979~2003|Olusegun Obasanjo was sworn in on 29 May 1999.
his|3|Which president died in office in 2010?|Umaru Musa Yar'Adua|Sani Abacha~Muhammadu Buhari~Murtala Mohammed|Vice President Goodluck Jonathan became acting president and then president.
his|3|The Ogoni activist Ken Saro-Wiwa was executed in which year?|1995|1993~1998~1990|His execution with eight others led to Nigeria's suspension from the Commonwealth.
his|2|The Oyo Empire was ruled by a king with which title?|Alaafin|Ooni~Oba~Emir|The Alaafin of Oyo still holds the title today. The Ooni is the king of Ife.
his|3|Which empire, centred near Lake Chad, lasted for about a thousand years?|Kanem-Bornu|Songhai~Oyo~Benin|Kanem-Bornu was ruled by the Sayfawa dynasty for many centuries.
eco|1|What is the smaller unit of the naira?|Kobo|Cent~Pesewa~Shilling|One naira equals 100 kobo.
eco|2|In which year did the naira replace the Nigerian pound?|1973|1960~1965~1980|The naira was introduced on 1 January 1973.
eco|1|What is the largest naira note in circulation?|₦1,000|₦500~₦2,000~₦5,000|The ₦1,000 note was introduced in 2005.
eco|1|Where is the Dangote Petroleum Refinery?|Lekki, Lagos|Port Harcourt~Warri~Kaduna|The refinery in the Lekki Free Zone is Africa's largest.
eco|2|What is the capacity of the Dangote Refinery?|650,000 barrels a day|150,000 barrels a day~300,000 barrels a day~1.2 million barrels a day|It is one of the largest single-train refineries in the world.
eco|2|In which year did Nigeria join OPEC?|1971|1960~1965~1980|Nigeria joined the Organization of the Petroleum Exporting Countries in 1971.
eco|1|Which state is Nigeria's leading cocoa producer?|Ondo|Kano~Enugu~Lagos|Ondo, Ogun, Osun, Cross River and Oyo produce most of Nigeria's cocoa.
eco|2|In the 1960s, which city was famous for its groundnut pyramids?|Kano|Ibadan~Jos~Maiduguri|Bags of groundnuts were stacked into tall pyramids for export.
eco|2|Nigeria is the world's largest producer of which crop?|Cassava|Cocoa~Coffee~Wheat|Nigeria is also the largest producer of yams, growing about two thirds of the world's supply.
eco|2|Which payments company did Stripe buy in 2020?|Paystack|Flutterwave~Interswitch~Opay|The deal, worth about $200 million, was a landmark for African tech.
eco|2|Which bridge, opened in 2022, links Asaba and Onitsha?|Second Niger Bridge|Third Mainland Bridge~Jebba Bridge~Murtala Mohammed Bridge|The 1.6 km bridge eases traffic on the old Niger Bridge, opened in 1965.
eco|2|Which deep-sea port opened in Lagos in 2023?|Lekki Deep Sea Port|Apapa Port~Tin Can Island Port~Badagry Deep Sea Port|Lekki Deep Sea Port is Nigeria's first deep-sea port and can take very large container ships.
eco|2|Which Lagos rail line opened to passengers in September 2023?|Blue Line|Red Line~Green Line~Purple Line|The Blue Line runs from Marina to Mile 2. The Red Line followed in 2024.
eco|3|What is Nigeria's VAT rate?|7.5%|5%~10%~15%|VAT went from 5% to 7.5% in 2020, and the 2025 tax laws kept the rate.
eco|2|What was Nigeria's eNaira, launched in 2021?|Africa's first central bank digital currency|A mobile banking app~A new coin~A crypto exchange|The CBN launched the eNaira in October 2021.
eco|2|Who was appointed CBN Governor in September 2023?|Olayemi Cardoso|Godwin Emefiele~Lamido Sanusi~Charles Soludo|Cardoso replaced Godwin Emefiele.
eco|1|Which is the most populous country in Africa?|Nigeria|Ethiopia~Egypt~DR Congo|Nigeria has more than 200 million people, the most in Africa.
eco|2|Which Nigerian business leader has been ranked Africa's richest person?|Aliko Dangote|Mike Adenuga~Femi Otedola~Abdulsamad Rabiu|Dangote built his fortune in cement, sugar, salt and now refining.
eco|2|Nigeria's stock exchange is called what?|Nigerian Exchange (NGX)|Lagos Stock Market~Abuja Securities Exchange~West African Bourse|NGX is based in Lagos and was formerly the Nigerian Stock Exchange.
eco|3|Which city was once the heart of Nigeria's textile industry, with mills such as Kaduna Textiles?|Kaduna|Kano~Aba~Lagos|Many Kaduna mills closed in the 2000s, but Aba and Kano remain trading hubs.
eco|2|Which was Nigeria's first standard-gauge railway, opened in 2016?|Abuja to Kaduna|Lagos to Ibadan~Itakpe to Warri~Kano to Maradi|The Lagos to Ibadan line followed in 2021.
eco|3|Bitumen deposits in Nigeria are mainly found in which state?|Ondo|Enugu~Kogi~Plateau|Nigeria has one of the world's largest bitumen deposits, mostly in Ondo, Ogun and Edo.
eco|2|Enugu is nicknamed the Coal City. What was mined there?|Coal|Tin~Gold~Limestone|Coal was found at Enugu in 1909 and powered Nigeria's railways.
eco|2|Which mineral made the Jos Plateau famous during colonial times?|Tin|Gold~Coal~Iron ore|Tin mining left behind the mining ponds still seen around Jos.`;
const QCATS=[["now","Current affairs","#E5484D"],["pol","Politics & government","#3E63DD"],["fb","Football & sport","#30A46C"],["cul","Culture & festivals","#D6409F"],["tour","Tourist centres","#12A594"],["geo","Geography & landscape","#A0743F"],["his","History","#F76B15"],["ent","Music & Nollywood","#8E4EC6"],["eco","Economy & business","#C58A00"],["pl","States & places","#0090FF"]];
const QC={};QCATS.forEach(c=>QC[c[0]]=c);
const rnd=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const qh=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36)};
const QB=QTXT.trim().split("\n").map(l=>{const f=l.split("|");return {id:"q"+qh(f[2]),c:f[0],d:+f[1],q:f[2],a:f[3],w:f[4].split("~"),x:f[5]}});
let QG=null;
function qGen(){if(QG)return QG;QG=[];
 const zoneOf=s=>(STATES.find(y=>y[0]===s)||[])[3],SN=STATES.map(y=>dn(y[0]));
 const near=(ans,pref,all)=>{const p=shuf(pref.filter(v=>v!==ans));return [...new Set(p.concat(shuf(all.filter(v=>v!==ans))))].slice(0,3)};
 const sameZone=z=>STATES.filter(y=>y[3]===z).map(y=>dn(y[0]));
 STATES.forEach(x=>{const nm=dn(x[0]),z=STATES.filter(y=>y[3]===x[3]&&y!==x);
  if(x[0]!=="FCT")QG.push({id:"g:cap:"+x[0],c:"pl",d:["Lagos","Kano","Rivers","Oyo","Enugu","Kaduna","Borno","Edo"].includes(x[0])?1:2,mk:()=>({q:"What is the capital of "+nm+" State?",a:x[1],w:near(x[1],z.map(y=>y[1]),STATES.map(y=>y[1])),x:x[1]+" is the capital of "+nm+" State, in the "+ZN[x[3]]+" zone."})});
  QG.push({id:"g:zone:"+x[0],c:"pl",d:2,mk:()=>({q:"Which geopolitical zone is "+nm+" in?",a:ZN[x[3]],w:near(ZN[x[3]],[],Object.values(ZN)),x:nm+" is in the "+ZN[x[3]]+" zone, along with "+z.map(y=>dn(y[0])).join(", ")+"."})});
  QG.push({id:"g:lga:"+x[0],c:"pl",d:3,mk:()=>{const a=x[2],w=near(String(a),[a-4,a-2,a-1,a+1,a+2,a+3,a+5].filter(v=>v>2).map(String),[]);return {q:"How many "+(x[0]==="FCT"?"area councils":"local government areas")+" does "+nm+" have?",a:String(a),w:w,x:nm+" has "+a+(x[0]==="FCT"?" area councils.":" local government areas.")}}})});
 (typeof PRAW!=="undefined"?PRAW:[]).forEach(p=>{if(!zoneOf(p[3]))return;const a=dn(p[3]);QG.push({id:"g:tp:"+p[0],c:"pl",d:2,mk:()=>({q:"In which state would you find "+p[1]+"?",a:a,w:near(a,sameZone(zoneOf(p[3])),SN),x:p[1]+" is in "+p[4]+", "+a+". "+p[7]})})});
 const seen={};BASE.forEach(e=>{if(!e.state||!zoneOf(e.state)||seen[e.name])return;const a=dn(e.state),n=e.name.toLowerCase();if(n.includes(e.state.toLowerCase())||(e.city&&n.includes(String(e.city).toLowerCase()))||n.includes("abuja")||n.includes("lagos"))return;seen[e.name]=1;
  QG.push({id:"g:ev:"+qh(e.name),c:"pl",d:2,mk:()=>({q:"Which state hosts “"+e.name+"”?",a:a,w:near(a,sameZone(zoneOf(e.state)),SN),x:e.name+" takes place in "+(e.city?e.city+", ":"")+a+"."})})});
 return QG}
const qPool=c=>c==="pl"?qGen():QB.filter(x=>x.c===c);
function qHist(){try{const h=JSON.parse(localStorage.getItem("ne_qh")||"[]");return Array.isArray(h)?h:[]}catch(x){return []}}
function qSeen(id){const h=qHist().filter(x=>x!==id);h.push(id);try{localStorage.setItem("ne_qh",JSON.stringify(h.slice(-450)))}catch(x){}}
let Q={cat:"mix",list:null,i:0,picks:[],sc:0,st:0,fin:false,best:0,rounds:0};
try{Q.best=+localStorage.getItem("ne_best")||0;Q.rounds=+localStorage.getItem("ne_qp")||0}catch(x){}
/* Pick 10: never repeat inside a round, skip anything seen recently, and when a topic runs dry take the questions seen longest ago. */
function qPick(cat){const h=qHist(),age={};h.forEach((id,i)=>age[id]=i+1);const got=[],ids={};
 const slots=cat==="mix"?QCATS.map(c=>c[0]):Array(10).fill(cat);
 slots.forEach(c=>{let pool=qPool(c).filter(x=>!ids[x.id]);if(c==="pl"){const k=rnd(["cap","cap","zone","lga","tp","tp","ev"]),sub=pool.filter(x=>x.id.indexOf("g:"+k+":")===0);if(sub.length)pool=sub}if(!pool.length)return;
  const fresh=pool.filter(x=>!age[x.id]);let it;
  if(fresh.length)it=rnd(fresh);else{const old=pool.slice().sort((p,q)=>age[p.id]-age[q.id]);it=rnd(old.slice(0,Math.max(1,Math.ceil(old.length/3))))}
  ids[it.id]=1;got.push(it)});
 /* gentle ramp: easier questions first, mixed within each level */
 return shuf(got).sort((p,q)=>p.d-q.d).map(it=>{const b=it.mk?it.mk():it;return {id:it.id,c:it.c,d:it.d,q:b.q,a:b.a,x:b.x,opts:shuf([b.a].concat(b.w.slice(0,3)))}})}
function qStart(cat){Q.cat=cat||Q.cat||"mix";Q.list=qPick(Q.cat);Q.i=0;Q.picks=[];Q.sc=0;Q.st=0;Q.fin=false;if(Q.list[0])qSeen(Q.list[0].id);qTop()}
function qAns(i){const c=Q.list&&Q.list[Q.i];if(!c||Q.picks[Q.i]!==undefined||!c.opts[i])return;Q.picks[Q.i]=i;if(c.opts[i]===c.a){Q.sc+=10;Q.st++}else Q.st=0}
function qNext(){if(!Q.list||Q.picks[Q.i]===undefined)return;if(Q.i>=Q.list.length-1){Q.fin=true;Q.rounds++;Q.nb=Q.sc>Q.best;if(Q.nb)Q.best=Q.sc;try{localStorage.setItem("ne_best",Q.best);localStorage.setItem("ne_qp",Q.rounds)}catch(x){}}else{Q.i++;qSeen(Q.list[Q.i].id)}qTop()}
function qQuit(){Q.list=null;Q.fin=false;qTop()}
function qTop(){setTimeout(()=>{const e=document.querySelector(".qz");const vw=document.getElementById("view"),top=vw?Math.max(0,vw.getBoundingClientRect().top):0;if(e&&e.getBoundingClientRect().top<top-1)e.scrollIntoView({block:"start"})},0)}
function qShare(){const n=Q.list?Q.list.length:10,ok=Q.sc/10;window.open("https://wa.me/?text="+encodeURIComponent("I got "+ok+" out of "+n+" on the NaijaOuting Nigeria quiz ("+(Q.cat==="mix"?"mixed topics":QC[Q.cat][1])+"). Can you beat me?"),"_blank","noopener")}
const qTag=c=>'<span class="qtag" style="--c:'+QC[c][2]+'">'+QC[c][1]+'</span>';
const qDiff=d=>'<span class="qdiff" title="Difficulty"><i class="on"></i><i'+(d>1?' class="on"':'')+'></i><i'+(d>2?' class="on"':'')+'></i>'+["Easy","Medium","Hard"][d-1]+'</span>';
function qRate(k,n){const p=k/n;return p===1?"Perfect round":p>=.8?"Naija expert":p>=.6?"Well done":p>=.4?"Good effort":"Keep exploring"}
function quizView(){let h='<div class="page"><div class="qz">';
 if(!Q.list){const total=QB.length+qGen().length;
  h+='<div class="qhero"><span class="eyb">NaijaOuting quiz</span><h1 class="hdf">How well do you know Nigeria?</h1><p>Ten questions on current affairs, politics, football, culture, places and more. Questions rotate, so you won’t see the same ones again soon.</p>'+
  '<div class="qstats"><div><b>'+Q.best+'</b><span>Best score</span></div><div><b>'+Q.rounds+'</b><span>Rounds played</span></div><div><b>'+total+'</b><span>Questions</span></div></div>'+
  '<div class="act"><button class="btn p qgo" data-a="qr" data-v="mix">Start mixed quiz</button></div><span class="qnote">One question from each topic</span></div>'+
  '<div class="h3">Or choose a topic</div><div class="qcats">'+QCATS.map(c=>'<button class="qcat" data-a="qr" data-v="'+c[0]+'" style="--c:'+c[2]+'"><i></i><b>'+c[1]+'</b><span>'+qPool(c[0]).length+' questions</span></button>').join("")+'</div>'+
  '<p class="sm" style="margin-top:14px">Current-affairs questions are based on news reports up to '+QASOF+'. Spotted something out of date? <button class="lnk" data-a="go" data-v="contact">Tell us</button></p>'}
 else if(Q.fin){const n=Q.list.length,k=Q.sc/10,R=52,C=2*Math.PI*R,by={};
  Q.list.forEach((c,i)=>{const b=by[c.c]||(by[c.c]=[0,0]);b[1]++;if(c.opts[Q.picks[i]]===c.a)b[0]++});
  h+='<div class="card qres"><svg viewBox="0 0 128 128" width="132" height="132" aria-hidden="true"><circle cx="64" cy="64" r="'+R+'" fill="none" stroke="var(--ln)" stroke-width="10"/><circle cx="64" cy="64" r="'+R+'" fill="none" stroke="var(--ac)" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+(C*k/n).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 64 64)"/><text x="64" y="62" text-anchor="middle" font-size="34" font-weight="800" fill="var(--tx)" font-family="inherit">'+k+'</text><text x="64" y="84" text-anchor="middle" font-size="13" fill="var(--mu)" font-family="inherit">of '+n+'</text></svg>'+
  '<div><span class="eyb">'+(Q.cat==="mix"?"Mixed topics":QC[Q.cat][1])+'</span><h2 class="hdf">'+qRate(k,n)+'</h2><p class="sm">'+Q.sc+' points'+(Q.nb?' · a new best on this device':' · best on this device '+Q.best)+'</p>'+
  '<div class="act"><button class="btn p" data-a="qr">Play again</button><button class="btn" data-a="qquit">Choose a topic</button><button class="btn" data-a="qshare">Share on WhatsApp</button></div></div></div>';
  if(Q.cat==="mix")h+='<div class="h3">By topic</div><div class="card qby">'+QCATS.filter(c=>by[c[0]]).map(c=>{const b=by[c[0]];return '<div class="qbyr" style="--c:'+c[2]+'"><span><i></i>'+c[1]+'</span><b class="'+(b[0]===b[1]?"ok":"no")+'">'+(b[0]===b[1]?"✓":"✗")+'</b></div>'}).join("")+'</div>';
  h+='<div class="h3">Review your answers</div><div class="qrev">'+Q.list.map((c,i)=>{const mine=c.opts[Q.picks[i]],ok=mine===c.a;
   return '<details class="card qri'+(ok?" ok":" no")+'"><summary><span class="qn">'+(ok?"✓":"✗")+'</span><span class="qrq">'+esc(c.q)+'</span></summary><div class="qrb">'+(ok?'':'<div><span class="sm">Your answer</span> '+esc(mine||"")+'</div>')+'<div><span class="sm">Answer</span> <b>'+esc(c.a)+'</b></div><p>'+esc(c.x)+'</p></div></details>'}).join("")+'</div>'}
 else{const c=Q.list[Q.i],pk=Q.picks[Q.i],done=pk!==undefined,n=Q.list.length;
  h+='<div class="qtop"><span>'+(Q.cat==="mix"?"Mixed quiz":QC[Q.cat][1])+'</span><span class="qct">Question <b>'+(Q.i+1)+'</b> of '+n+'</span><span><b>'+Q.sc+'</b> pts'+(Q.st>1?' · '+Q.st+' in a row':'')+'</span></div>'+
  '<div class="qseg" aria-hidden="true">'+Q.list.map((x,i)=>'<i class="'+(Q.picks[i]!==undefined?(x.opts[Q.picks[i]]===x.a?"ok":"no"):i===Q.i?"on":"")+'"></i>').join("")+'</div>'+
  '<div class="card qcard"><div class="qmeta">'+qTag(c.c)+qDiff(c.d)+(c.c==="now"?'<span class="qasof">As of '+QASOF+'</span>':'')+'</div><h2 class="hdf qq">'+esc(c.q)+'</h2><div class="qopts" role="group" aria-label="Answers">'+
  c.opts.map((o,i)=>{const ok=o===c.a;return '<button class="qopt'+(done?(ok?" ok":i===pk?" no":" dim"):"")+'" data-a="qa" data-v="'+i+'"'+(done?" disabled":"")+'><span class="k">'+"ABCD"[i]+'</span><span class="qt">'+esc(o)+'</span>'+(done&&ok?'<span class="qi">✓</span>':done&&i===pk?'<span class="qi no">✗</span>':'')+'</button>'}).join("")+'</div>';
  if(done){const ok=c.opts[pk]===c.a;h+='<div class="qfb '+(ok?"ok":"no")+'" role="status"><b>'+(ok?"Correct · +10 points":"Not quite. The answer is "+esc(c.a)+".")+'</b><p>'+esc(c.x)+'</p></div><div class="qnav"><button class="lnk" data-a="qquit">End quiz</button><button class="btn p" data-a="qn">'+(Q.i>=n-1?"See my results":"Next question →")+'</button></div>'}
  else h+='<div class="qnav"><button class="lnk" data-a="qquit">End quiz</button><span class="sm qkh">Press 1–4 to answer</span></div>';
  h+='</div>'}
 return h+'</div></div>'}
window.QUIZ_READY=1;
