# Smart100: working notes

This file is the standard for writing and maintaining the hundred articles. Read it before adding or editing one.

## Who it is for

The reader is a quick, technically trained adult, typically an engineer or founder, who did not grow up in the United States and wants the general knowledge that people around them take for granted. They are widely curious and comfortable with numbers. They did not have American schooling, television or dinner-table politics. The test for including something is: would an educated American be surprised that a smart adult did not know this?

The author has asked that the series leave out psychology, confidence, public speaking, body language and "how to talk to people". Do not add them.

Each article ends by connecting its subject to building or funding companies.

## The standard for an article

- **Length.** About 10,000 words of body text. The build prints the count. Aim for 9,500 to 11,000.
- **Depth.** Between a newspaper explainer and a textbook chapter. Enough that the reader can follow any conversation on the subject and knows where to go next.
- **Structure.** 18 to 24 `##` sections. An opening with a concrete scene or fact. Tables and figures wherever structure helps. A closing section "Why this matters if you build or fund companies". Then a `:::takeaways` box.
- **Boxes.** Use `:::phrase` for vocabulary and idioms, `:::myth` for common mistakes, `:::case` for worked examples, `:::data` for dated facts, `:::compare` for how other countries do it (India, Nepal and Britain are useful anchors), `:::warn` for things that can get the reader into trouble, `:::note` for asides.
- **Quiz.** Ten questions, four options each, one correct, with an explanation that teaches. Test understanding, not recall of numbers. The build moves the correct answer so that it is spread evenly across the positions, so write the options in any order and never refer to another option by its position ("both of the above").
- **Terms.** About 22 to 24, one sentence each. A term may be defined in only one article, since the glossary keeps the first definition it meets. Check for duplicates before adding.
- **Go deeper.** Six to eight books or sources. Where a subject is contested, list a strong book from each side.
- **Sources.** Every dated or current fact gets a line under `=== sources`.

## Writing rules

- Plain words, short sentences, active voice. Explain every term the first time it appears, in bold.
- No em dashes. No filler words such as "genuinely", "honestly", "straightforward". Go easy on "not X, but Y".
- American spelling.
- No invented biography or credentials for the author.
- Examples that are made up must say so.
- Law, tax, immigration, medicine and money: label as education, not advice.

## Politics, religion, race and other contested ground

Write as a fair-minded explainer.

- State settled facts plainly. Where people disagree about values or policy, give each side's strongest case in terms its own supporters would accept, and do not pick a winner.
- Describe the parties, politicians and movements with the same tone and the same level of detail.
- Search before writing anything current: who holds office, election results, court rulings, laws in force, statistics. Write the date into the text ("as of November 2026") and list the source.
- When a later event changes an earlier article, fix the earlier article in the same commit.

## Process for each article

1. Check `src/syllabus.js` for the title and slug. The source files are named with the three-digit number: `005-a.md`, `005-b.md` and so on. Parts are joined in name order. Five parts of about 2,000 words each is a good rhythm.
2. Search for every current fact the article will state. Fetch the pages, since search results alone give only titles.
3. Write the parts. The header (`n`, `title`, `summary`, `updated`, then `---`) goes in the first part only. `=== quiz`, `=== terms`, `=== deeper` and `=== sources` go in the last part only.
4. Re-read each part against what you know and what you fetched. Fix or soften anything you cannot support.
5. `node build.js`. Check the word count and that no glossary term is duplicated.
6. Run the browser test (below) and look at screenshots of any new figure at desktop and phone widths.
7. Update the status table in `README.md` and the list at the end of this file. Commit and push.

## Figures

Fenced blocks starting with ` ```fig TYPE `. Options are `key: value` lines. Rows are `- a | b | c`.

| Type | Rows | Options |
|---|---|---|
| `cards` | `- Title | text` | `title`, `cols` |
| `steps` | `- Title | text`, numbered | `title`, `cols` |
| `flow` | `- Title | text`, drawn top to bottom with arrows | `title` |
| `ladder` | `- Title | text`, narrow at top to wide at bottom | `title`, `top`, `bottom` |
| `timeline` | `- When | what` | `title` |
| `stats` | `- Big value | label | note` | |
| `bars` | `- Label | number | note | key` (the last column highlights the row) | `title`, `prefix`, `unit`, `max`, `caption` |
| `matrix` | four rows: top left, top right, bottom left, bottom right | `x: left -> right`, `y: bottom -> top` |
| `funnel` | `- Label | number | note` | |
| `curve` | `- Series | comma separated values` | `x`, `y`, `xstart`, `xstep`, `ymin`, `ymax`, `yprefix`, `ysuffix`, `xplain: yes` when the horizontal axis is years |

Do not start a body line with `===`. Do not start a `##` heading with a digit, since the browser test cannot select an anchor whose id begins with one. Close every `:::` box with `:::` on its own line.

## Checks

```
node build.js
python3 -m http.server 8766 --directory dist &
node tools/smoke.js dist/smart100 http://localhost:8766/smart100/
```

The test loads every page at desktop and phone widths, looks for console errors, sideways scrolling, broken links and anchors, answers every quiz question, and checks that progress, the saved reading position, the theme and the glossary filter work. It needs Playwright, which is not a project dependency. It must finish with `"problems":0`.

## Commits

Small and descriptive. One commit per article or batch, plus separate commits for changes to the generator or styles. Push to `main`. Vercel redeploys on every push.

## Progress

Published: 1 to 50. Tracks 1 to 5 are complete.

Next: track 6 (51 onward), then tracks 7 to 10 in order. 61, 62, 70 to 77 and 79 overlap Ground Up.

Notes for later articles, promised by earlier ones:

- Article 5 is written. It promises that article 6 (everyday law) returns to the argument over lawsuits and tort reform, that article 9 covers immigration courts and the immigration system, and that article 10 (the culture wars) sets out each side on abortion, guns, race in admissions and similar questions.
- Facts in article 5 that will need refreshing: the count of judges appointed (new Senate in January 2027), the Supreme Court's approval rating, emergency docket figures each October, executions and prison numbers each year, and adoption of the new bar exam.
- Article 6 is written. It promises that article 8 (regulation of technology) covers Section 230 and the argument over it, that article 9 (immigration) covers speech-based visa revocations, social media screening and immigration enforcement at the door, that article 13 (housing) covers zoning and both sides on rent control, that article 14 (work) covers employment law and non-competes in full, and that article 16 (paperwork of adult life) covers choosing insurance, and wills and inheritance.
- Facts in article 6 that will need refreshing: the DEA decision on moving recreational marijuana to Schedule III and the count of legal states, AAUP v. Rubio in the First Circuit, the Tesla Autopilot appeal, whether any court rules that AI output is a product, the yearly nuclear-verdict count, border device searches each October, the status of the CFPB, and new state laws on lawsuits and litigation funding.
- Article 7 is written. It promises that article 81 (pharma and biotech) returns to drug patents and India's rules, and that article 87 (media and entertainment) explains how money flows in music.
- Facts in article 7 that will need refreshing: the AI training cases (New York Times v. OpenAI, any appeals ruling on a generative model, Kadrey v. Meta), the Patent Office's rules on challenges to patents, yearly patent counts each January (IFI Claims) and November (WIPO), the Public Domain Day examples each January, and the CRISPR patent dispute.
- Article 8 is written. It promises that article 83 (semiconductors) covers export controls on chips, and it points to Backstory for Rockefeller and Standard Oil.
- Facts in article 8 that will need refreshing: the Google search appeal in the D.C. Circuit, the FTC's appeal against Meta, the Amazon trial (February 2027), the Apple case, the yearly merger filing threshold each January, the count of state privacy laws, the children's online safety bills in Congress, appeals of the March 2026 social media verdict, state AI laws and any federal override, the EU AI Act dates, and the Paramount and Warner Bros. Discovery deal.
- Article 9 is written. It promises that article 15 (tax) explains worldwide taxation of residents and citizens.
- Facts in article 9 that will need refreshing, most of them every few months: the Visa Bulletin dates, the $100,000 H-1B fee appeals, the H-1B lottery each March, the student rule and Open Doors each November, the diversity lottery suspension, the travel bans and the 75-country pause, the gold card, temporary protected status, the refugee ceiling each October, enforcement and border figures each October and November, Gallup each July, and whatever the new Congress does from January 2027. The author came to the United States from Nepal, so keep the Nepal details current.
- Article 10 is written. It promises that article 19 (religion) covers American religion and article 24 (race and civil rights) the history. Keep its rule in later articles: each side's case in its own terms, sides named as they name themselves, and vary which comes first.
- Facts in article 10 that will need refreshing: abortion law by state and ballot measures each November, Gallup's May surveys on abortion and same-sex marriage, the Supreme Court's pending case on bans of semiautomatic rifles, gun deaths each July, college enrollment by race each October, the Ten Commandments cases, FBI crime figures each August, and state counts for laws on transgender questions.
- Article 11 is written. It promises that article 81 (pharma and biotech) explains how drugs are developed, approved and priced, and that article 68 (public health) covers epidemics and the evidence on vaccines. Article 82 (healthcare as a business) should build on it and not repeat it.
- Facts in article 11 that will need refreshing: national health spending each January, Census coverage figures each September, the KFF employer survey each October, marketplace enrollment and premiums each winter, the Medicare trustees' report each June, the Medicaid work requirement from January 2027, Medicare's negotiated drug prices, the vaccine schedule and measles counts, and who runs the health department.
- Article 12 is written. It promises that article 24 (race and civil rights) tells the story of school desegregation and that article 90 (big money) explains how endowments invest. It leans on articles 9, 10 and 11 for foreign students, race in admissions and the path to becoming a doctor.
- Facts in article 12 that will need refreshing: College Board prices each November, Clearinghouse enrollment each October and January, admission rates each spring, Gallup on confidence in higher education each July, NAEP results (next in 2027), the student loan rules and default counts, the Education Department's status, the federal scholarship tax credit from 2027 and the count of states taking part, Harvard's case and any settlement, endowment sizes each autumn, and which colleges require tests.
- Article 13 is written. It promises that article 16 (paperwork of adult life) explains how the credit score is built and that article 24 (race and civil rights) takes up the history of housing segregation. It points to Backstory 29 for the crash of 2008.
- Facts in article 13 that will need refreshing: the median home price, sales pace and mortgage rate each month (NAR), the homeownership rate each quarter, the NAR buyer profile each November, the Harvard housing report each June, rents (Apartment List), state zoning laws each session (Pew's yearly roundup), how the 2026 ROAD to Housing Act is carried out and the investor ban, Fannie Mae and Freddie Mac's status, rent control laws and New York's rent board, the homelessness count (published each spring) and federal policy on Housing First, property tax measures, and insurance premiums.
- Article 14 is written. It promises that article 16 (paperwork of adult life) covers the 401(k) and similar accounts, and it points to Zero to Unicorn for option plans and vesting.
- Facts in article 14 that will need refreshing: the monthly jobs report, union membership each January (BLS), state minimum wages each January, non-compete laws (Washington's ban takes effect June 30, 2027), the labor board's membership and rulings after Trump v. Slaughter, the EEOC's actions on diversity programs, the overtime salary threshold, the tips and overtime deductions (they end after 2028), the count of states with paid leave and pay-range laws, remote work shares, and the first contracts at Starbucks and Amazon.
- Article 15 is written. It promises that article 16 (paperwork of adult life) explains how the Social Security benefit is earned and covers retirement accounts, and that a later article on trade takes up tariffs. It points to Zero to Unicorn for QSBS, the 83(b) election and options.
- Facts in article 15 that will need refreshing: brackets, the standard deduction and other thresholds each November (IRS), federal receipts, deficit and debt each November (CBO), the IRS's staffing and filing-season figures each spring, tariff refunds and new tariffs after the February 2026 ruling, the remittance tax rules once final, the Social Security trustees' date each June, the temporary deductions that end after 2028, the SALT cap that reverts in 2030, state income tax changes, and FBAR penalty amounts each January.
- Article 16 is written. It makes no new promises. Article 84 (insurance) and article 83 (Wall Street) should build on it and not repeat it.
- Facts in article 16 that will need refreshing: the average FICO score (FICO reports each spring and autumn), household debt each quarter (New York Fed), average card rates and the fate of the 10 percent cap, car insurance prices, 401(k) and IRA limits each November, the Social Security adjustment each October and the trust fund date each June, medical debt on credit reports, and whether a totalization agreement with India is signed.
- Article 17 is written. It promises that article 24 (race and civil rights) treats slavery's legacy, that article 30 covers the vocabulary of business leisure, and that article 90 (big money) describes family offices.
- Facts in article 17 that will need refreshing: Census income and poverty each September, the Federal Reserve's wealth shares each quarter, the Forbes 400 each September, Pew's surveys of class identity, the Fed's yearly survey on the $400 expense each May, and any change to the accredited investor rule.
- Article 18 is written. It makes no new promises. Article 87 (media, entertainment and gaming) should treat the business of studios, streaming, music and games and not repeat the news landscape.
- Facts in article 18 that will need refreshing, many of them within months: the ownership table (Paramount Skydance and CNN, Versant, any sale of the Washington Post or other titles), Gallup's trust figures each September, Pew's news platform survey each autumn, cable ratings each quarter, the Northwestern local news count each October, New York Times subscribers each quarter, the president's lawsuits against news organizations, the broadcasting regulator's actions, public media a second year after the cut, the press freedom index each May, and AI licensing deals and lawsuits.
- Article 19 is written. It points to Home Field for the holidays. Article 60 (the Western canon) should build on its Bible sections and not repeat them, and article 28 (idioms) should not repeat its list of biblical phrases.
- Facts in article 19 that will need refreshing: Pew's religion surveys (the yearly update each autumn and the next Religious Landscape Study), the Supreme Court's pending cases on the Ten Commandments in classrooms, religious preschools and religious charter schools, final 2026 exit polls by religion, and the count and politics of American Catholics under Pope Leo XIV.
- Article 20 is written. It promises that later articles on history and on race describe segregation and the removal of Native peoples (21 to 24).
- Facts in article 20 that will need refreshing: Census population estimates for states each December or January, for metropolitan areas each March and for cities each May, forecasts of the 2030 apportionment, the venture capital shares by region each January, the status of Washington and Puerto Rico, and the Colorado River negotiations.
- Article 21 is written. It ends at 1865 and promises that article 22 explains Reconstruction, carpetbaggers and Jim Crow. It points to Backstory for the Civil War, Native nations, the frontier, cotton, the early railroads and the chartered companies.
- Facts in article 21 that will need refreshing: the Smithsonian dispute and any further orders, the 1776 Commission, state laws on teaching history, the names of army bases, and the twenty-dollar bill.
- Article 22 is written. It ends in 1945 and promises that article 23 continues from the Cold War, that article 24 tells how Jim Crow was dismantled, and that article 88 (Silicon Valley history) begins with Terman and the wartime research labs. It points to Backstory for the frontier, the robber barons, mass production, the immigrant waves, Prohibition, the Depression, both world wars and the dollar.
- Facts in article 22 that will need refreshing: living Second World War veterans (VA projection each year) and the Juneteenth holiday's status.
- Article 23 is written. It runs to December 2026 and promises that article 24 tells the civil rights movement in full, that article 88 tells Silicon Valley's history from Fairchild, and that later articles on China and the world since 1991 take up American decline. It points to Backstory for Korea, Vietnam, Iraq and Afghanistan, the space race, the presidents, the decades, oil and manias.
- Facts in article 23 that will need refreshing: the Iran war and the Strait of Hormuz, the new Congress from January 2027 and its leaders, the president's approval rating, any further impeachment or major Supreme Court rulings on executive power, and the AI boom.
- Article 24 is written. It keeps its promises to articles 12, 13, 17 and 20 and makes none of its own. It defines Section 1981, disparate impact, preclearance and colorblindness; later articles on venture and law should point back rather than redefine them.
- Facts in article 24 that will need refreshing: redistricting after Louisiana v. Callais before 2028, Pew's wealth figures (next Survey of Consumer Finances in 2028), Census income each September, Mapping Police Violence each winter, Black founders' venture share each January, California's reparations bureau and local commissions, executive orders and suits on DEI and disparate impact, and intermarriage figures.
- Article 25 is written. It points to Home Field for the sports in depth and to article 30 for golf as business leisure. Article 28 (idioms) should not repeat its sports phrases, and article 87 (media) should build on its media rights section.
- Facts in article 25 that will need refreshing: champions each year (Super Bowl in February, NBA and Stanley Cup in June, World Series in October), betting handle and revenue each spring (AGA), the count of betting states, prediction market lawsuits, college revenue-sharing cap and any federal law, NFL and NBA media deals, private equity rules in leagues, and LIV and PGA Tour talks.
- Article 26 is written. It promises that article 27 covers memes and the social media moments that replaced shared television, and that article 30 returns to golf. Article 28 (idioms) should not repeat its film and Western phrases, and article 87 (media and entertainment) should build on its industry section.
- Facts in article 26 that will need refreshing: the Oscars each March, the Emmys each September, box office each January, Nielsen's Gauge shares, the Paramount and Warner Bros. combination, late-night shows after The Late Show ended, and union contracts on AI.
- Article 27 is written. It promises that article 87 explains how money flows in music (already promised by article 7). Article 28 (idioms) should not repeat its music, theater, gaming or internet slang lists.
- Facts in article 27 that will need refreshing: the Grammys each February, RIAA revenue each March, Pew's social media survey each autumn, the TikTok joint venture, Merriam-Webster's word of the year each December, the Live Nation antitrust case, AI music lawsuits and licenses, and the slang table (it ages within a year).
- Article 28 is written. It promises that article 30 covers poker and golf vocabulary and that article 60 (Western canon) explains the books behind its literary references. It defines runway, burn rate, moat, unicorn, technical debt and dry powder; later articles on startups and finance should point back.
- Facts in article 28 that will need refreshing: the startup and AI jargon lists (they date within a year or two), and company language guidelines after the DEI rollback.
- Article 29 is written. It points to Home Field for the holidays. Article 30 should not repeat its dress codes or business-meal customs.
- Facts in article 29 that will need refreshing: Bankrate's tipping survey each summer, The Knot's wedding study each February, the Farm Bureau's Thanksgiving cost each November, NRF's holiday forecast each October, tipped minimum wage measures, the tips deduction (ends after 2028), and holidays recognized by states and school districts.
- Article 30 is written. It points to article 90 (big money) for philanthropy and great fortunes, and to Home Field for poker and golf in depth. It defines expected value; later articles on investing should point back.
- Facts in article 30 that will need refreshing: NGF golf participation each spring, Gallup's drinking survey each August, Epic and Ikon prices each spring, the WSOP each summer, LIV and PGA Tour talks, tariffs on American whiskey, and the craft brewery count.
- Article 31 is written. It promises that article 32 covers the Byzantine fall of 1453, the Inca and Aztecs, and Indian numerals reaching Europe; that article 40 covers Greek astronomy and science; that article 42 returns to the Thucydides trap; and that article 77 discusses the Bronze Age collapse as a supply chain case.
- Facts in article 31 that will need refreshing: the Parthenon Marbles talks, the Vesuvius Challenge, and other repatriation cases.
- Article 32 is written. It promises that article 33 begins with Gutenberg's consequences, the Medici's Renaissance and the voyages after 1492; that article 34 takes up the Needham question; that article 44 covers the Rus and Ukraine dispute; and that articles 68 and 77 return to plague and networks.
- Facts in article 32 that will need refreshing: few. Notre-Dame visitor numbers and the Hagia Sophia's status.
- Article 33 is written. It keeps article 32's promises on Gutenberg, the Medici and the voyages, and points article 34 to the Needham question. It defines Renaissance, Reformation, Enlightenment, Social contract and Mercantilism.
- Facts in article 33 that will need refreshing: the Louvre's visitor numbers and its renovation (new entrance by 2031).
- Article 34 is written. It answers the Needham question and the debate over slavery and industrialization, and promises that article 39 covers Ricardo, Mill and Marx in depth. It defines Industrial Revolution, Great Divergence, Nationalism, Gold standard and New imperialism.
- Facts in article 34 that will need refreshing: Benin Bronze returns (Cambridge, the British Museum's 1963 law).
- Articles 35 to 38 are written (World War I and the interwar years, World War II, the Cold War and decolonization, the world since 1991). They point to Backstory for the wars in depth. Article 38 points to article 69 for climate science and to Ground Up and article 72 for solar. Smart100 already defines Lend-Lease, Marshall Plan, Cold War, Containment, NATO, Mutually assured destruction, Domino theory, Cuban Missile Crisis, McCarthyism, Sputnik, Thucydides trap and Dayton Agreement; do not redefine them.
- Facts in articles 35 to 38 that will need refreshing: living WWII veterans (VA projection each year) and hibakusha (each summer), US troops in Korea, the Ukraine war and any ceasefire, the Gaza toll and ceasefire, the Strait of Hormuz crisis, AI capital spending and venture totals.
- Article 39 is written (economic ideas). It defines Physiocrats, Laissez-faire, Division of labor, Invisible hand, Comparative advantage, Opportunity cost, Malthusian trap, Classical economists, Labor theory of value, Surplus value, Historical materialism, Marginal revolution, Elasticity, Market failure, Externality, Creative destruction, Aggregate demand, Multiplier, Austrian school, Monetarism, Phillips curve, Rational expectations and Public choice. Article 56 covers game theory and article 53 political philosophy. Facts to refresh: the Fed chair (Kevin Warsh since May 2026) and the economics Nobel each October.
- Article 40 is written (science and technology). It defines Heliocentrism, Empiricism, Calculus, Royal Society, Peer review, Periodic table, Thermodynamics, Electromagnetism, Germ theory, Industrial research lab, Theory of relativity, Big science, Big Bang, Plate tectonics, Double helix, Turing machine, AI winter, Multiple discovery and Matthew effect. It leaves Transistor, Moore's law, Natural selection, Quantum mechanics, Vaccine, Nuclear fission and Deep learning undefined for articles 61, 64, 68, 72 and 73 to define. Facts to refresh: the science Nobels each October.
- Article 41 is written (world map). It defines Purchasing power parity, GDP per capita, Demographic transition, Total fertility rate, Demographic dividend, Dependency ratio, Megacity, Lingua franca, Chokepoint, Levant, Maghreb, Sahel, Caucasus, Sub-Saharan Africa, Global South, Nearshoring and Monsoon. Facts to refresh: world population (Census each July), IMF GDP ranking each April and October, Nepal remittance share, the euro area and ASEAN membership, the Indus treaty and the Nile dam.
- Article 42 is written (China). It defines Confucianism, Opium Wars, Kuomintang, Long March, Reform and opening, Special economic zone, Politburo Standing Committee, State-owned enterprise, Hukou, Local government financing vehicle, Common prosperity, Involution, Made in China 2025, Great Firewall, One China policy, Taiwan Relations Act, Variable interest entity and Guanxi. Article 47 should build on its Taiwan section and article 73 on its chip section. Facts to refresh: China's GDP each quarter, population each January, the growth target each March, US-China tariffs and the truce (rare-earth controls deferred to January 10, 2027), military purges, the Pentagon report each December, the defense budget each March.
- Article 43 is written (Europe and the EU). It defines the EU institutions (Commission, European Council, Council of the EU, Parliament, Court of Justice, ECB), Single market, Schengen Area, Euro area, Customs union, Qualified majority voting, Subsidiarity, Brussels effect, Eurozone crisis, Social market economy, Mittelstand, Debt brake, Coalition government and Euroscepticism. Facts to refresh: the ECB rate and Lagarde's successor (she leaves February 7, 2027), euro area growth and inflation, the French budget and the April 2027 presidential election (Le Pen's cassation appeal), Germany's AfD polling and reforms, Britain's prime minister (Andy Burnham since July 2026), Hungary under Magyar, the EU-India trade deal's ratification, Ukraine's loan and accession talks.
- Article 44 is written (Russia and the post-Soviet world). It defines Kievan Rus, Tsar, Serfdom, Collectivization, Holodomor, Great Terror, KGB, Siloviki, Loans for shares, Belovezha Accords, Near abroad, Color revolutions, Frozen conflict, Euromaidan, Donbas, Minsk agreements, Hybrid warfare, Budapest Memorandum, Oil price cap, Shadow fleet, Wagner Group, CSTO and Eurasian Economic Union. Facts to refresh: the war and the Abu Dhabi talks, the Bank of Russia rate and forecasts, Russian population figures, New START's aftermath, India's Russian oil purchases after the February 2026 deal.
- Article 45 is written (Middle East). It defines Kurds, Ottoman Empire, Mandate system, Wahhabism, Zionism, West Bank, Yom Kippur War, Camp David Accords, Hezbollah, Intifada, Hamas, Oslo Accords, Two-state solution, Israeli settlements, Pan-Arabism, Baath Party, Muslim Brotherhood, Supreme Leader, IRGC, Axis of Resistance, JCPOA, Gulf Cooperation Council, Rentier state and Abraham Accords. Facts to refresh: the Iran war, Hormuz and talks, Mojtaba Khamenei, the Gaza ceasefire and Board of Peace, Israel's new government (Eisenkot's confidence vote, expected mid-December 2026), Syria, Lebanon, the Houthis, oil prices.
- Article 46 is written (India and South Asia). It defines British Raj, Indian National Congress, Lok Sabha, Rajya Sabha, License Raj, Green Revolution, Liberalization, Global capability center, Aadhaar, UPI, India Stack, BJP, Hindutva, Article 370, GST, Demonetization, Caste system, Dalit, Reservations, Production-linked incentive, Quad, Non-resident Indian, Line of Control and Durand Line. Facts to refresh: India's GDP each quarter and the RBI rate (6 percent after December 4, 2026), UPI volumes, the US and EU trade deals, state elections, Pakistan, Bangladesh under Tarique Rahman, Nepal under Balendra Shah (sworn in March 27, 2026), Sri Lanka.
- Article 47 is written (Japan, Korea, Taiwan and Southeast Asia). It defines Four Asian Tigers, Developmental state, Meiji Restoration, Zaibatsu, Pacifist constitution, Keiretsu, Lost decade, Abenomics, Comfort women, Yasukuni Shrine, Demilitarized Zone, Chaebol, Korean Wave, Juche, Strategic ambiguity, First island chain, Silicon shield, ASEAN, RCEP, CPTPP, Pancasila, Doi Moi, Bumiputera and Nine-dash line. Article 73 (chips) should build on its Taiwan section. Facts to refresh: Japan under Takaichi and the Bank of Japan rate, Korea's president and local results, Taiwan's politics after the November 2026 local elections, Vietnam's tariff deal, Thailand under Anutin, Myanmar after the junta's election, the South China Sea.
- Article 48 is written (Latin America and Africa). It defines Creole, Mestizo, Caudillo, Import substitution industrialization, Dependency theory, Hyperinflation, Washington Consensus, Pink tide, Maquiladora, Peronism, Chavismo, Dollarization, Mercosur, Pan-Africanism, African Union, Neopatrimonialism, Structural adjustment, Eurobond, Informal economy, Resource curse, CFA franc, African Continental Free Trade Area, Mobile money and Leapfrogging. Facts to refresh: Venezuela after Maduro's capture (Rodríguez, the transition plan, oil), Brazil after Lula's October 2026 win, Colombia under de la Espriella, Chile under Kast, Argentina's inflation and Milei, Mexico and the USMCA review, Sudan's war and displacement, the IMF's Africa forecast each April and October.
- Article 49 is written (global institutions, trade and sanctions). It defines Tariff, Security Council, General Assembly, Secretary-General, IMF, World Bank, GATT, MFN, Section 232, Section 301, Export controls, Entity List, Secondary sanctions, SWIFT, ICJ and others; later articles should point back. Facts to refresh: American tariffs (Section 122 ended July 24, 2026; Section 301 and 338 tariffs since), the WTO's state, the UN Secretary-General selection (Grynspan led straw polls in November 2026; the term starts January 2027), sanctions on Russia and Iran, export controls on chips, the bodies the United States left in January 2026.
- Article 50 is written (war, defense and nuclear weapons). It defines Fog of war, Combatant command, Joint Chiefs of Staff, All-volunteer force, Defense industrial base, Military-industrial complex, Article 5, Extended deterrence, AUKUS, Five Eyes, Anti-access/area denial, Uranium enrichment, Tactical nuclear weapon, Second-strike capability, Nuclear triad, Nuclear Non-Proliferation Treaty, Arms control, Missile defense, Loitering munition, Electronic warfare, Hypersonic missile, Gray-zone conflict, Just war theory and Laws of war. Article 52 (ethics) should point to its just war section. Facts to refresh: SIPRI spending each April, nuclear figures each June and arms transfers each March, the defense budget and Golden Dome, NATO spending at each summit, the wars in Ukraine, Gaza and Iran, Guard deployments in the courts, anything replacing New START.
- Articles 38 and 44 were updated in December 2026 for India's agreement to stop buying Russian oil, and 38 for Nepal's March 2026 election.
- Article 13 (housing) and article 12 (education) are referred to from article 2.
- Article 90 (big money) is referred to from article 2 for state pension funds.
- Facts that will need refreshing: who controls Congress (new Congress sworn in January 2027), the December 11, 2026 funding deadline, the debt limit expected to bind in 2027, the redistricting cases after Louisiana v. Callais.
