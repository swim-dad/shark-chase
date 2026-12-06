const SWSVG=`<svg class="sw" viewBox="0 -14 60 144">
  <g class="leg l1"><path d="M26.5 74 L24.5 120" stroke="#dfe9f2" stroke-width="5" stroke-linecap="round"/></g>
  <g class="leg l2"><path d="M33.5 74 L35.5 120" stroke="#dfe9f2" stroke-width="5" stroke-linecap="round"/></g>
  <g class="arm ar1"><path d="M17.5 37 L15.5 79" stroke="#e8f1f8" stroke-width="4.8" stroke-linecap="round"/></g>
  <g class="arm ar2"><path d="M42.5 37 L44.5 79" stroke="#e8f1f8" stroke-width="4.8" stroke-linecap="round"/></g>
  <path d="M15.5 36.5 Q30 31.5 44.5 36.5 Q43.5 42 40 58 Q30 62 20 58 Q16.5 42 15.5 36.5Z" fill="#e8f1f8"/>
  <path d="M20.5 58 Q30 62 39.5 58 L37.5 74 Q30 76.5 22.5 74Z" fill="#1c2b3a"/>
  <ellipse cx="30" cy="27" rx="6.4" ry="7.8" fill="#1c2b3a"/>
  <path d="M24.2 24.5 Q30 21.5 35.8 24.5" stroke="#f2c14e" stroke-width="1.2" fill="none"/>
  <g class="face"><ellipse cx="30" cy="28.5" rx="5.2" ry="5.8" fill="#e8f1f8"/><circle cx="27.8" cy="27.5" r=".9" fill="#1c2b3a"/><circle cx="32.2" cy="27.5" r=".9" fill="#1c2b3a"/></g>
</svg>`;
const SKSVG=`<svg class="sk" viewBox="0 0 70 170">
  <path d="M27 52 C15 62 7 74 2 84 C13 80 22 73 29 66Z M43 52 C55 62 63 74 68 84 C57 80 48 73 41 66Z" fill="#b9c6d1" stroke="#0b1a28" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M30 104 C25 110 22 115 20 120 C26 117 30 114 32 111Z M40 104 C45 110 48 115 50 120 C44 117 40 114 38 111Z" fill="#b9c6d1" stroke="#0b1a28" stroke-width="1.2" stroke-linejoin="round"/>
  <g class="tail"><path d="M37 122 C36.6 138 36 152 35 168 C34 152 33.4 138 33 122Z" fill="#b9c6d1" stroke="#0b1a28" stroke-width="1.2" stroke-linejoin="round"/></g>
  <path d="M35 2 C44 10 47.5 30 46.5 54 C45.5 82 40.5 106 36.5 126 L33.5 126 C29.5 106 24.5 82 23.5 54 C22.5 30 26 10 35 2Z" fill="#dfe7ee" stroke="#0b1a28" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M35 40 L35 66" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
  <path d="M28.5 18 l1.6 1 M41.5 18 l-1.6 1" stroke="#0b1a28" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;
const BEAST=`<svg class="beast" viewBox="0 -14 60 144"><defs><radialGradient id="eyeglow"><stop offset="0" stop-color="#ffd27a"/><stop offset=".45" stop-color="#ff5a1f"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient></defs>
<g class="cl c3"><path d="M21 84 L10 101" stroke="#3a2414" stroke-width="10" stroke-linecap="round"/><path d="M7 104 q-3 1 -4 4 M9 105 q-1 2 -1 5 M11 105 q1 2 1 5" stroke="#efe6d3" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>
<g class="cl c4"><path d="M39 84 L50 101" stroke="#3a2414" stroke-width="10" stroke-linecap="round"/><path d="M53 104 q3 1 4 4 M51 105 q1 2 1 5 M49 105 q-1 2 -1 5" stroke="#efe6d3" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>
<g class="cl c1"><path d="M17 45 L3 32" stroke="#3a2414" stroke-width="11" stroke-linecap="round"/><path d="M-1 29 q-3 -3 -3 -8 M1 27 q-1 -4 0 -8 M4 27 q1 -4 3 -7 M6 29 q3 -3 6 -4" stroke="#f4ecdb" stroke-width="1.7" fill="none" stroke-linecap="round"/></g>
<g class="cl c2"><path d="M43 45 L57 32" stroke="#3a2414" stroke-width="11" stroke-linecap="round"/><path d="M61 29 q3 -3 3 -8 M59 27 q1 -4 0 -8 M56 27 q-1 -4 -3 -7 M54 29 q-3 -3 -6 -4" stroke="#f4ecdb" stroke-width="1.7" fill="none" stroke-linecap="round"/></g>
<g class="ctail"><circle cx="30" cy="95" r="2.8" fill="#2c1b0e"/></g>
<path d="M9 44 Q8 32 21 30 L39 30 Q52 32 51 44 Q49 70 41 88 Q30 97 19 88 Q11 70 9 44Z" fill="#46301b"/>
<ellipse cx="30" cy="45" rx="17" ry="11" fill="#6a4a2c"/><path d="M16 42 q3 -6 7 -7 M22 40 q3 -5 7 -6 M31 39 q3 -5 7 -4 M38 40 q4 -3 7 0 M19 47 q4 -3 8 -3 M33 46 q4 -3 9 -1" stroke="#a88a63" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M13 50 q5 10 12 12 M47 50 q-5 10 -12 12 M22 66 q8 5 16 0 M20 76 q10 6 20 0" stroke="#2a190c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<path d="M20 15 l-4 -3 l1 6z M40 15 l4 -3 l-1 6z" fill="#2f1d0f"/>
<ellipse cx="30" cy="22" rx="11.5" ry="10.5" fill="#4f341d"/>
<path d="M21.5 19.5 L28 23 M38.5 19.5 L32 23" stroke="#120b05" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="25.6" cy="24.2" r="3.4" fill="url(#eyeglow)"/><circle cx="34.4" cy="24.2" r="3.4" fill="url(#eyeglow)"/><circle cx="25.6" cy="24.2" r="1" fill="#fff3c4"/><circle cx="34.4" cy="24.2" r="1" fill="#fff3c4"/>
<ellipse cx="30" cy="12" rx="6.2" ry="7" fill="#7a5a3a"/><path d="M26 15 q4 2 8 0" stroke="#3a2414" stroke-width="1.2" fill="none"/>
<ellipse cx="30" cy="8" rx="2.9" ry="2" fill="#0e0905"/>
<ellipse cx="30" cy="3.6" rx="4.6" ry="2.8" fill="#3a0d08"/><path d="M26.4 2.6 l1 2.8 l1 -2.8z M33.6 2.6 l-1 2.8 l-1 -2.8z M28.8 2.2 l.6 1.6 l.6 -1.6z M31.2 2.2 l-.6 1.6 l-.6 -1.6z" fill="#fbf7ea"/>
</svg>`;
const GOAT=`<svg class="goat" viewBox="0 -14 60 144"><g class="gl g1"><path d="M21 44 L9 33" stroke="#e9dfca" stroke-width="4.6" stroke-linecap="round"/><circle cx="9" cy="33" r="2.6" fill="#4a3d30"/></g><g class="gl g2"><path d="M39 44 L51 33" stroke="#e9dfca" stroke-width="4.6" stroke-linecap="round"/><circle cx="51" cy="33" r="2.6" fill="#4a3d30"/></g><g class="gl g3"><path d="M22 84 L11 96" stroke="#e9dfca" stroke-width="4.6" stroke-linecap="round"/><circle cx="11" cy="96" r="2.6" fill="#4a3d30"/></g><g class="gl g4"><path d="M38 84 L49 96" stroke="#e9dfca" stroke-width="4.6" stroke-linecap="round"/><circle cx="49" cy="96" r="2.6" fill="#4a3d30"/></g><path d="M30 92 q-3 7 0 10 q3 -3 0 -10z" fill="#e2d6bd"/><ellipse cx="30" cy="64" rx="14.5" ry="27" fill="#f4ecdc"/><path d="M30 42 L30 86" stroke="#e2d6bd" stroke-width="3" stroke-linecap="round"/><ellipse cx="19" cy="31" rx="7" ry="2.6" transform="rotate(-25 19 31)" fill="#e9dfca"/><ellipse cx="41" cy="31" rx="7" ry="2.6" transform="rotate(25 41 31)" fill="#e9dfca"/><ellipse cx="30" cy="28" rx="8.4" ry="11.5" fill="#f4ecdc"/><ellipse cx="30" cy="18" rx="5.6" ry="4.6" fill="#e6d8c0"/><path d="M26.5 26 Q20 30 22.5 40 M33.5 26 Q40 30 37.5 40" stroke="#8a7760" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="24.6" cy="23.5" r="1.3" fill="#2a2118"/><circle cx="35.4" cy="23.5" r="1.3" fill="#2a2118"/></svg>`;
const FOCUS={Free:['Strong kick off every wall','Breathe less in the last 15','Fast finish into the wall'],Back:['Tight streamline off walls','Count strokes from the flags','Hip rotation every stroke'],Breast:['Long pullout off every wall','Quick hands, strong kick','Glide timing'],Fly:['Kick-driven rhythm','Breathe every other stroke','Strong underwaters'],IM:['Clean stroke-change turns','Even pace on the first 50','Breast leg push']};
const ORCA=`<svg class="beast" viewBox="0 -14 60 144"><defs><radialGradient id="oeyeglow"><stop offset="0" stop-color="#e9fbff"/><stop offset=".45" stop-color="#4fd2ff"/><stop offset="1" stop-color="#4fd2ff" stop-opacity="0"/></radialGradient>
<linearGradient id="oback" x1="0" x2="1"><stop offset="0" stop-color="#05080b"/><stop offset=".5" stop-color="#26323c"/><stop offset="1" stop-color="#05080b"/></linearGradient></defs>
<g class="cl c1"><path d="M17 44 C8 40 0 44 -4 54 C4 56 12 54 19 50Z" fill="#0d1218" stroke="#9fb4c4" stroke-width=".8"/></g>
<g class="cl c2"><path d="M43 44 C52 40 60 44 64 54 C56 56 48 54 41 50Z" fill="#0d1218" stroke="#9fb4c4" stroke-width=".8"/></g>
<g class="ctail"><path d="M30 88 C24 98 13 104 3 106 C12 112 24 110 30 100 C36 110 48 112 57 106 C47 104 36 98 30 88Z" fill="#0d1218" stroke="#9fb4c4" stroke-width=".8"/></g>
<path d="M30 -2 C41 -2 49 12 50 30 C51 56 44 78 34 93 L26 93 C16 78 9 56 10 30 C11 12 19 -2 30 -2Z" fill="url(#oback)" stroke="#9fb4c4" stroke-width=".9"/>
<path d="M11 20 C10 12 14 8 17 10 C15 16 14 24 15 30 C12 28 11 24 11 20Z M49 20 C50 12 46 8 43 10 C45 16 46 24 45 30 C48 28 49 24 49 20Z" fill="#f2f6f8"/>
<path d="M21 54 C26 50 34 50 39 54 C36 60 24 60 21 54Z" fill="#9aa9b6" opacity=".85"/>
<path d="M30 36 L32.6 58 L30 64 L27.4 58Z" fill="#33424e" stroke="#c9dbe6" stroke-width=".8"/>
<circle cx="16.5" cy="22" r="3.6" fill="url(#oeyeglow)"/><circle cx="43.5" cy="22" r="3.6" fill="url(#oeyeglow)"/><circle cx="16.5" cy="22" r="1" fill="#fff"/><circle cx="43.5" cy="22" r="1" fill="#fff"/>
<path d="M18 16 L24 20 M42 16 L36 20" stroke="#000" stroke-width="2" stroke-linecap="round"/>
<path d="M24 1.5 C27 4 33 4 36 1.5 C34 6 26 6 24 1.5Z" fill="#7a0d18"/><path d="M25 2 l1 1.8 l1 -1.6 l1 1.9 l1 -1.8 l1 1.9 l1 -1.8 l1 1.9 l1 -1.8 l1 1.6 l1 -1.8" fill="none" stroke="#fff" stroke-width=".7"/>
<path d="M30 6 C30 20 30 30 30 34" stroke="#56707f" stroke-width="1.2" opacity=".7" fill="none"/>
</svg>`;
// Honey (top-down): black with the badger's silver stripe down the back, purple cap, long claws, glowing eyes
const HONEY=`<svg class="beast" viewBox="0 -14 60 144"><defs><radialGradient id="heyeglow"><stop offset="0" stop-color="#ffd27a"/><stop offset=".45" stop-color="#ff5a1f"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>
<linearGradient id="hstripe" x1="0" x2="1"><stop offset="0" stop-color="#9aa3b2"/><stop offset=".5" stop-color="#f4f6f9"/><stop offset="1" stop-color="#9aa3b2"/></linearGradient></defs>
<g class="cl c3"><path d="M21 84 L11 99" stroke="#15151c" stroke-width="8" stroke-linecap="round"/><path d="M8 102 q-3 1 -4 4 M10 103 q-1 2 -1 5 M12 103 q1 2 1 5" stroke="#efe6d3" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>
<g class="cl c4"><path d="M39 84 L49 99" stroke="#15151c" stroke-width="8" stroke-linecap="round"/><path d="M52 102 q3 1 4 4 M50 103 q1 2 1 5 M48 103 q-1 2 -1 5" stroke="#efe6d3" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>
<g class="cl c1"><path d="M17 45 L4 33" stroke="#15151c" stroke-width="9" stroke-linecap="round"/><path d="M0 30 q-4 -4 -4 -10 M2 28 q-2 -5 0 -10 M5 28 q1 -5 4 -9 M7 30 q3 -3 7 -5" stroke="#f4ecdb" stroke-width="1.7" fill="none" stroke-linecap="round"/></g>
<g class="cl c2"><path d="M43 45 L56 33" stroke="#15151c" stroke-width="9" stroke-linecap="round"/><path d="M60 30 q4 -4 4 -10 M58 28 q2 -5 0 -10 M55 28 q-1 -5 -4 -9 M53 30 q-3 -3 -7 -5" stroke="#f4ecdb" stroke-width="1.7" fill="none" stroke-linecap="round"/></g>
<g class="ctail"><path d="M30 90 L30 103" stroke="#15151c" stroke-width="4.5" stroke-linecap="round"/></g>
<path d="M11 46 Q10 34 22 32 L38 32 Q50 34 49 46 Q47 70 40 88 Q30 96 20 88 Q13 70 11 46Z" fill="#17171f"/>
<path d="M18 36 Q30 30 42 36 Q41 64 34 91 L26 91 Q19 64 18 36Z" fill="url(#hstripe)"/>
<path d="M24 46 q6 -3 12 0 M24 58 q6 -3 12 0 M25 70 q5 -3 10 0" stroke="#8a93a2" stroke-width="1.1" fill="none" stroke-linecap="round"/>
<circle cx="19.5" cy="23" r="2.6" fill="#dfe3ea"/><circle cx="40.5" cy="23" r="2.6" fill="#dfe3ea"/>
<ellipse cx="30" cy="21" rx="11" ry="10" fill="#1d1d26"/>
<path d="M19.5 25 Q20 15 30 14.5 Q40 15 40.5 25 Q36 31 30 31 Q24 31 19.5 25Z" fill="#8f3be0"/><path d="M24 19 q5 -3 11 -1" stroke="#c9a2f2" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M21.5 15.5 L28 18.5 M38.5 15.5 L32 18.5" stroke="#05050a" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="25.6" cy="17.2" r="3.4" fill="url(#heyeglow)"/><circle cx="34.4" cy="17.2" r="3.4" fill="url(#heyeglow)"/><circle cx="25.6" cy="17.2" r="1" fill="#fff3c4"/><circle cx="34.4" cy="17.2" r="1" fill="#fff3c4"/>
<ellipse cx="30" cy="10" rx="5.4" ry="5.6" fill="#2c2c36"/><ellipse cx="30" cy="6.8" rx="2.6" ry="1.8" fill="#05050a"/>
<ellipse cx="30" cy="3" rx="4.2" ry="2.5" fill="#3a0d08"/><path d="M26.8 2 l1 2.6 l1 -2.6z M33.2 2 l-1 2.6 l-1 -2.6z" fill="#fbf7ea"/>
</svg>`;
// Turtle (top-down): shell with scutes, long front flippers, steady glowing gold eyes, no cap
const TURTLE=`<svg class="beast" viewBox="0 -14 60 144"><defs><radialGradient id="teyeglow"><stop offset="0" stop-color="#fff6c0"/><stop offset=".45" stop-color="#ffc83d"/><stop offset="1" stop-color="#ffc83d" stop-opacity="0"/></radialGradient>
<radialGradient id="tshellg" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#d7a95a"/><stop offset=".6" stop-color="#9a6a2a"/><stop offset="1" stop-color="#5c3a14"/></radialGradient></defs>
<g class="cl c3"><path d="M20 70 C14 76 10 82 9 90 C14 88 19 82 23 76Z" fill="#7ea23a" stroke="#2e4a14" stroke-width=".9"/></g>
<g class="cl c4"><path d="M40 70 C46 76 50 82 51 90 C46 88 41 82 37 76Z" fill="#7ea23a" stroke="#2e4a14" stroke-width=".9"/></g>
<g class="cl c1"><path d="M17 36 C8 38 0 46 -6 60 C2 58 10 52 19 46Z" fill="#8fb444" stroke="#2e4a14" stroke-width=".9"/><path d="M14 40 C8 44 3 50 0 56" stroke="#e9f0b8" stroke-width="1" fill="none" stroke-linecap="round"/></g>
<g class="cl c2"><path d="M43 36 C52 38 60 46 66 60 C58 58 50 52 41 46Z" fill="#8fb444" stroke="#2e4a14" stroke-width=".9"/><path d="M46 40 C52 44 57 50 60 56" stroke="#e9f0b8" stroke-width="1" fill="none" stroke-linecap="round"/></g>
<g class="ctail"><path d="M27 80 L30 90 L33 80Z" fill="#7ea23a" stroke="#2e4a14" stroke-width=".8"/></g>
<ellipse cx="30" cy="20" rx="7" ry="9" fill="#8fb444" stroke="#2e4a14" stroke-width=".9"/>
<path d="M25 18 L30 21 L35 18 M30 21 L30 26" stroke="#4e7a22" stroke-width=".9" fill="none"/>
<circle cx="25.8" cy="16.5" r="3" fill="url(#teyeglow)"/><circle cx="34.2" cy="16.5" r="3" fill="url(#teyeglow)"/><circle cx="25.8" cy="16.5" r=".9" fill="#2a1a05"/><circle cx="34.2" cy="16.5" r=".9" fill="#2a1a05"/>
<path d="M27 11.5 q3 -2 6 0" stroke="#c9b36a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<ellipse cx="30" cy="52" rx="18" ry="27" fill="#3a2410"/><ellipse cx="30" cy="52" rx="15.5" ry="24" fill="url(#tshellg)"/>
<path d="M30 30 L24 38 L24 48 L30 54 L36 48 L36 38Z M24 48 L24 60 L30 66 L36 60 L36 48 M30 66 L30 74 M24 38 L16 40 M36 38 L44 40 M24 56 L15 58 M36 56 L45 58 M26 64 L20 72 M34 64 L40 72" stroke="#2a1806" stroke-width="1.1" fill="none" stroke-linejoin="round"/>
<path d="M20 36 Q26 30 34 30" stroke="#ffe7a8" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".8"/>
</svg>`;
// which lane art each beast swims with (CHASE-04)
const LANEBEAST={bear:BEAST,orca:ORCA,badger:HONEY,turtle:TURTLE};
