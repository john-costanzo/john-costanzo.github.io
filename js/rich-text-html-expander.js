// ==UserScript==
// @name         Rich Text HTML Expander
// @namespace    http://tampermonkey.net/
// @version      2026-12-16_20-47
// @description  Intercepts typing and inserts an expansion text via native HTML paste handling
// @match        *://*/*
// @grant        none
// ==/UserScript==

( function( ) {
    'use strict';

    const EXPANSIONS = {
        ";'": "“${CURSOR}”",
        ";-": "<hr>",
        "1st": "1<sup>st</sup>",
        "2nd": "2<sup>nd</sup>",
        "3rd": "3<sup>rd</sup>",
        "4th": "4<sup>th</sup>",
        "5th": "5<sup>th</sup>",
        "6th": "6<sup>th</sup>",
        "7th": "7<sup>th</sup>",
        "8th": "8<sup>th</sup>",
        "9th": "9<sup>th</sup>",
        "0th": "0<sup>th</sup>",
        "1th": "1<sup>th</sup>",
        "2th": "2<sup>th</sup>",
        "3th": "3<sup>th</sup>",
        ";ag": "${CURSOR}CPHA Board of Directors Meeting - Wednesday, ${DATE \"MMMM D\" \"the third Wednesday of this month\"} at 1 pm<p>Please join us at the clubhouse on Wednesday, ${DATE \"MMMM D\" \"the third Wednesday of this month\"} at 1 pm for a meeting of the CPHA Board of Directors. <p> <p>The agenda is attached and is, as always, subject to change.<div><font size=\"4\" color=\"#0000ff\" face=\"georgia, serif\">—</font></div> <div><font size=\"4\" color=\"#0000ff\" face=\"georgia, serif\">John Costanzo</font></div> <div><font size=\"4\" color=\"#0000ff\" face=\"georgia, serif\">CPHA Board of Directors</font></div>",
        ";amm": "<style type=\"text/css\">div, li, p {font-size:large;}</style>${CURSOR}Request to post approved CPHA Board meeting minutes for its ${DATE \"MMMM D, YYYY\" \"third Wednesday of last month\"} meeting<p>Attached are approved CPHA Board meeting minutes for its ${DATE \"MMMM D, YYYY\" \"third Wednesday of last month\"} meeting.<p>Please post them to the CPHA website.<p>​Thanks.<p>",
        ";angry": "<img src=\"https://em-content.zobj.net/source/skype/289/angry-face_1f620.png\" width=\"42\" height=\"42\" alt=\"Angry Face on Skype Emoticons 1.2\"/>",
        ";bam": "<span style=\"font-size: x-large;\">💥</span>",
        ";beatingheart": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/beating-heart_1f493.gif\" width=\"42\" height=\"42\" alt=\"Beating Heart on Noto Color Emoji, Animated 14.0\"/>",
        ";bdm": "<style type=\"text/css\">div, li, p {font-size:large;}</style>Draft minutes from the ${DATE \"MMMM D, YYYY\" \"third Wednesday of this month\"} board meeting<p>Attached are draft meeting minutes for the ${DATE \"MMMM D, YYYY\" \"third Wednesday of this month\"} board meeting. Feel free to review them and provide comments to me.<p>I'll post them by <b>${DATE \"DDDD, MMMM D, YYYY\" +3D}</b>.<p>Thanks.​",
        ";bem": "<style type=\"text/css\">div, li, p {font-size:large;}</style>​Draft executive session minutes for ${DATE \"DDDD, MMMM D, YYYY\" \"most recent Tuesday\"}<p>Attached, please find draft workshop minutes for ${DATE \"DDDD, MMMM D, YYYY\" \"most recent Tuesday\"}. They are attached as well as posted to the Board-only's File Cabinet under “Executive Sessions.”​ ​​I welcome your feedback.<p>I'll reflect your comments and remove the draft status by <b>${DATE \"DDDD, MMMM D, YYYY\" +3D}</b>.<p>",
        ";bh": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/beating-heart_1f493.gif\" width=\"42\" height=\"42\" alt=\"Beating Heart on Noto Color Emoji, Animated 14.0\"/>",
        ";bwm": "<style type=\"text/css\">div, li, p {font-size:large;}</style>​${CURSOR}Draft workshop minutes for ${DATE \"DDDD, MMMM D, YYYY\" \"most recent Tuesday\"}<p>Attached, please find draft workshop minutes for ${DATE \"DDDD, MMMM D, YYYY\" \"most recent Tuesday\"}. They are attached as well as posted to the Board-only's File Cabinet under “Workshops.”​ ​​I welcome your feedback.<p>I'll reflect your comments and remove the draft status by <b>${DATE \"DDDD, MMMM D, YYYY\" +3D}</b>.<p>",
        ";caution": "<span style=\"font-size: x-large;\">⚠️</span>",
        ";checkmark": "<span style=\"font-size: x-large;\">✅</span>",
        ";confused": "<img src=\"https://em-content.zobj.net/source/skype/289/confused-face_1f615.png\" width=\"42\" height=\"42\" alt=\"Confused Face on Skype Emoticons 1.2\"/>",
        ";cow": "<img src=\"https://em-content.zobj.net/source/microsoft-teams/337/cow-face_1f42e.png\" width=\"66\" height=\"66\" alt=\"Cow Face on Microsoft Teams 1.0\"/>",
        ";crazy": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/winking-face-with-tongue_1f61c.gif\" width=\"42\" height=\"42\" alt=\"Winking Face with Tongue on Noto Color Emoji, Animated 14.0\"/>",
        ";cry": "<img src=\"https://em-content.zobj.net/source/skype/289/crying-face_1f622.png\" width=\"42\" height=\"42 alt=\"Crying Face on Skype Emoticons 1.2\"/>",
        ";cwpuz": "Crossword Puzzle feedback<p>Sue,<p><font size=large face=\"georgia, serif\">Attached, please find a draft crossword puzzle for the next edition of the <i>Carriage Post</i>. I look forward (as always) to your comments.<p>Thanks.<p>",
        ";cwsub": "<style type=\"text/css\">div, li, p {font-size:large;}</style>Crossword puzzle submission for the ${DATE \"MMMM YYYY\" +3W} Carriage Post<p>Sue,<p>Please find a puzzle for the ${DATE \"MMMM YYYY\" +3W} <i>Carriage Post</i>, attached.<p><p>Thanks.<p>",
        ";date": "${DATE \"YYYY-MM-D\"}: ",
        ";dmm": "<style type=\"text/css\">div, li, p {font-size:large;}</style>${CURSOR}Request to post draft ${DATE \"MMMM D, YYYY\" \"third Wednesday of this month\"} CPHA Board meeting minutes<p>Attached are draft CPHA Board minutes for its ${DATE \"MMMM D, YYYY\" \"third Wednesday of this month\"} meeting.<p>Please post them to the CPHA website.<p>​Thanks.<p>",
        ";dtime": "${DATE \"DDDD, MMMM D, YYYY, h:mm:ss a\"}",
        ";emb": "<span style=\"font-size: 2em;\">🫢</span>",
        ";explode": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/exploding-head_1f92f.gif\" width=\"42\" height=\"42\" alt=\"Exploding Head on Noto Color Emoji, Animated 14.0\"/>",
        ";eyeroll": "<img src=\"https://media.tenor.com/0vt7Jp33bDkAAAAC/face-with-rolling-eyes-joypixels.gif\" width=\"42\" height=\"42\"  alt=\"Eye Roll Emoji GIFs | GIFDB.com\"/>",
        ";eyes": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/eyes_1f440.gif\" width=\"42\" height=\"42\" alt=\"Eyes on Noto Color Emoji, Animated 14.0\"/>",
        ";fear": "<img src=\"https://em-content.zobj.net/source/skype/289/face-screaming-in-fear_1f631.png\" width=\"42\" height=\"42\" alt=\"Face Screaming in Fear on Skype Emoticons 1.2\"/>",
        ";flame": "<span style=\"font-size: x-large;\">🔥</span>",
        ";gotv1": "<style type=\"text/css\">div, li, p {font-size:large;}</style>${CURSOR}Henderson County Democrats really need your help!<p>Thank you for volunteering to help write and send postcards <span style=\"font-size: x-large; font-weight: bold;\">📬</span>. You don't need me to tell you how important this upcoming election will be. Now is your chance to do something about it.<p>The Henderson County Democratic Party has been busy knocking on doors and making phone calls and sending text messages to encourage voters to get to the polls. We'd like you to play your part now.<p>Over the next couple of weeks, we\'d like you to write 25 (or more?) postcards encouraging our neighbors to get to the polls and vote. During the last week in September, I would provide the postcards, addresses, and a script. You would write and mail postcards by October 10th</span>. It would be great if you could supply your own stamps. Otherwise, we may have some available at Democratic headquarters… or you can purchase them yourself and request reimbursement.<p><center><span style=\"font-size: x-large; font-weight: bold;\">👉&nbsp;Can we count on you to send out some postcards now?&nbsp;👈</span></center><p>Please let me know your decision by end of day ${DATE \"DDDD, MMMM D, YYYY\" +3D}.<p>Oh, and if you would like to be <i>removed</i> from this email list, please respond and I\'d be happy to make that happen.<p>Either way, thank you for your support.<p><span style=\"color:blue;\">John Costanzo<br>Henderson County Democrats<br>Postcard Drive Coordinator</span>",
        ";gotvi": "<style type=\"text/css\">div, li, p {font-size:large;}</style><div class=\"gmail_default\" style=\"font-size:large;color:rgb(0,0,0)\">​​${CURSOR}Henderson County Democrats: Get Out the Vote postcard instructions<p>Thanks again for volunteering to help motivate our fellow citizens to vote. And also for your patience, since we had an unforeseen delay in getting the postcards. <p>Here\'s what you\'ll need:</div> <ol> <li style=\"margin-left:15px\">You can pick up a packet of 25 postcards at the office of the Henderson County Democrats at our (new) office location at <a href=\"https://www.google.com/maps/place/2024+Asheville+Hwy+suite+f,+Hendersonville,+NC+28791/@35.3380422,-82.4735369,17z/data=!3m1!4b1!4m6!3m5!1s0x8859e9f8c3f773eb:0x1b647bb6746bbb4c!8m2!3d35.3380422!4d-82.4735369!16s%2Fg%2F11rnfb0tmf!5m1!1e1?entry=ttu&amp;g_ep=EgoyMDI1MTAyMC4wIKXMDSoASAFQAw%3D%3D\" target=\"_blank\" data-saferedirecturl=\"https://www.google.com/url?q=https://www.google.com/maps/place/2024%2BAsheville%2BHwy%2Bsuite%2Bf,%2BHendersonville,%2BNC%2B28791/@35.3380422,-82.4735369,17z/data%3D!3m1!4b1!4m6!3m5!1s0x8859e9f8c3f773eb:0x1b647bb6746bbb4c!8m2!3d35.3380422!4d-82.4735369!16s%252Fg%252F11rnfb0tmf!5m1!1e1?entry%3Dttu%26g_ep%3DEgoyMDI1MTAyMC4wIKXMDSoASAFQAw%253D%253D&amp;source=gmail&amp;ust=1769258547192000&amp;usg=AOvVaw1AK3NE7fV8_XbjRRIWZR_4\">2024 Asheville Highway, Suite F, Hendersonville, NC 28791</a> (near Monte's and the Ugly Mug). <ul> <li style=\"margin-left:15px\">The office is open from 11am to 2pm, Monday through Saturday. <i>Although if there is inclement weather, you may want to check our website (<a href=\"http://myhcdp.com/\" target=\"_blank\">myhcdp.com</a>) before you head out.</i></li></ul> </li> <li style=\"margin-left:15px\">Please pick up your postcards no later than <b>Wednesday, October 7th</b>.</li><li style=\"margin-left:15px\">Attached to this note are the addresses you will use to address the postcards.</li> <li style=\"margin-left:15px\"> Please use the following message on your postcards: <div style=\"margin-bottom:10px;padding:10px;background-color:rgb(255,248,220);border-left:6px solid rgb(255,228,102)\">The headlines tell us how important this election is.<p>Please be sure to vote early (October 15th - 31st) or on Election Day (November 3rd) and encourage your friends and family to do the same.<p>Thank you.</div> </li> <li style=\"margin-left:15px\">You may sign the note with your first name and last initial <i>(optional)</i>.</li> <li style=\"margin-left:15px\">Please try to mail all postcards no later than <b>October 10th</b>... although it would be okay to be a few days late.</li></ol> <p>Thanks for all your efforts!</p> <div dir=\"ltr\" class=\"gmail_signature\" data-lt-sig=\"1\">  <span style=\"color:blue;\">John Costanzo <br>Henderson County Democrats<br>Postcard Drive Coordinator</span>  </div>",
        ";happy": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/grinning-face-with-big-eyes_1f603.gif\" width=\"42\" height=\"42 alt=\"Grinning Face with Big Eyes on Noto Color Emoji, Animated 14.0\"/>",
        ";hearteyes": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/smiling-face-with-heart-eyes_1f60d.gif\" width=\"42\" height=\"42\" alt=\"Smiling Face with Heart-Eyes on Noto Color Emoji, Animated 14.0\"/>",
        ";hmm": "<img src=\"https://em-content.zobj.net/source/microsoft-teams/337/thinking-face_1f914.png\" width=\"42\" height=\"42\" alt=\"Thinking Face on Microsoft Teams 1.0\"/>",
        ";hr": "<hr>",
        ";hug": "<img src=\"https://1000logos.net/wp-content/uploads/2023/10/Hug-Emoji.png\" width=\"128\" height=\"96\" alt=\"Angry Face on Skype Emoticons 1.2\"/><p>",
        ";huh": "<img src=\"https://em-content.zobj.net/source/skype/289/confused-face_1f615.png\" width=\"42\" height=\"42\" alt=\"Confused Face on Skype Emoticons 1.2\"/>",
        ";idea": "<span style=\"font-size: x-large;\">💡</span>",
        ";jc": "​<p><font color=\\\"#0000ff\\\">— jc</font>",
        ";jnc": "​<font color=\\\"#0000ff\\\">— John Costanzo</font>",
        ";john": "<font color=\\\"#ff0000\\\">➢</font>&nbsp;<font color=\\\"#0000ff\\\">John Costanzo </font><i><font color=\\\"#999999\\\">${DATE \"DDDD, D MMMM YYYY\"}</font><font color=\\\"#0000ff\\\">:</font></i><font color=\\\"#0000ff\\\">&nbsp;</font> ",
        ";kiss": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/face-blowing-a-kiss_1f618.gif\" width=\"42\" height=\"42\" alt=\"Face Blowing a Kiss on Noto Color Emoji, Animated 14.0\"/>",
        ";laugh": "<img src=\"https://em-content.zobj.net/source/skype/289/rolling-on-the-floor-laughing_1f923.png\" width=\"42\" height=\"42 alt=\"Rolling on the Floor Laughing on Skype Emoticons 1.2\"/>",
        ";lips": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/kiss-mark_1f48b.gif\" width=\"42\" height=\"42\" alt=\"Kiss Mark on Noto Color Emoji, Animated 14.0\"/>",
        ";lorem": "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
        ";mad": "<img src=\"https://em-content.zobj.net/source/skype/289/angry-face_1f620.png\" width=\"42\" height=\"42\" alt=\"Angry Face on Skype Emoticons 1.2\"/>",
        ";memo": "📝",
        ";moo": "<img src=\"https://em-content.zobj.net/source/microsoft-teams/337/cow-face_1f42e.png\" width=\"66\" height=\"66\" alt=\"Cow Face on Microsoft Teams 1.0\"/>",
        ";nafy": "<i style=\"color: grey; font-size: medium;\">(No action for you.)</i><p>",
        ";notes": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/musical-notes_1f3b6.gif\" width=\"42\" height=\"42 alt=\"Musical Notes on Noto Color Emoji, Animated 14.0\"/>",
        ";ontarget": "<span style=\"font-size: x-large;\">🎯</span>",
        ";pc1": "<style type=\"text/css\">div, li, p {font-size:large;}</style>${CURSOR}Henderson County Democrats could use your help!<p>Thank you for volunteering to help write and send postcards <span style=\"font-size: x-large; font-weight: bold;\">📬</span>. This is an important activity to help build momentum for future Democratic victories.<p>Over the next couple of weeks, we\'d like you to write about 25 postcards welcoming newly registered voters and encouraging them to be active with the Henderson County Democrats. I would provide the postcards, addresses, and a script. You would write and mail postcards no later than the end of <span style=\"font-weight: bold;\">${DATE \"MMMM\" +2W}</span>. It would be great if you could supply your own stamps. Otherwise, we may have some available at Democratic headquarters… or you can purchase them yourself and request reimbursement.<p><center><span style=\"font-size: x-large; font-weight: bold;\">👉&nbsp;Can we count on you to send out some postcards now?&nbsp;👈</span></center><p>Please let me know your decision by end of day ${DATE \"DDDD, MMMM D, YYYY\" +3D}.<p>Oh, and if you would like to be <i>removed</i> from this email list, please respond and I\'d be happy to make that happen.<p>Either way, thank you for your support.<p><span style=\"color:blue;\">John Costanzo<br>Henderson County Democrats<br>Postcard Drive Coordinator</span>",
        ";pc2": "<span style=\"color:rgb(0,0,0);font-family:Georgia,serif;font-size:large\">I\'m checking whether this is something you\'d still be interested in doing.<p>If not, I\'d be happy to remove your name from the list.<p>Thanks.<p><font color=\\\"#0000ff\\\">— jc</font><p></span>",
        ";pca": "<style type=\"text/css\">div, li, p {font-size:large;}</style>${CURSOR}​Henderson County Democrats: postcard instructions<br class=\"gmail_default\" style=\"font-size:large;color:rgb(0,0,0)\"><div>Thanks again for volunteering to help motivate our fellow citizens to become more politically active. Here\'s what you\'ll need:</div> <ol> <li style=\"margin-left:15px\">A packet containing your postcards is waiting for you at the office of the Henderson County Democrats at our (new) office location at <a href=\"https://www.google.com/maps/place/2024+Asheville+Hwy+suite+f,+Hendersonville,+NC+28791/@35.3380422,-82.4735369,17z/data=!3m1!4b1!4m6!3m5!1s0x8859e9f8c3f773eb:0x1b647bb6746bbb4c!8m2!3d35.3380422!4d-82.4735369!16s%2Fg%2F11rnfb0tmf!5m1!1e1?entry=ttu&amp;g_ep=EgoyMDI1MTAyMC4wIKXMDSoASAFQAw%3D%3D\" target=\"_blank\" data-saferedirecturl=\"https://www.google.com/url?q=https://www.google.com/maps/place/2024%2BAsheville%2BHwy%2Bsuite%2Bf,%2BHendersonville,%2BNC%2B28791/@35.3380422,-82.4735369,17z/data%3D!3m1!4b1!4m6!3m5!1s0x8859e9f8c3f773eb:0x1b647bb6746bbb4c!8m2!3d35.3380422!4d-82.4735369!16s%252Fg%252F11rnfb0tmf!5m1!1e1?entry%3Dttu%26g_ep%3DEgoyMDI1MTAyMC4wIKXMDSoASAFQAw%253D%253D&amp;source=gmail&amp;ust=1769258547192000&amp;usg=AOvVaw1AK3NE7fV8_XbjRRIWZR_4\">2024 Asheville Highway, Suite F, Hendersonville, NC 28791</a> (near Monte's and the Ugly Mug). <ol type=\"a\"> <li style=\"margin-left:15px\">The office is open from 11am to 2pm, Monday through Saturday. <i>Although if there is inclement weather, you may want to check our website (<a href=\"http://myhcdp.com/\" target=\"_blank\">myhcdp.com</a>) before you head out.</i></li> <li style=\"margin-left:15px\">A packet with your name on it should be waiting for you on a table behind the partition in back of the desk on your left as you enter the office.</li> <li style=\"margin-left:15px\">If you cannot pick up your packet during office hours or have any issues, please let me know, and we\'ll make other arrangements.</li> </ol> </li> <li style=\"margin-left:15px\">Attached to this note are the addresses you will use to address the postcards. Note: names shaded in <span style=\"background-color:rgb(182,215,168)\">green</span> belong to a single address and therefore should receive a single postcard.</li> <li style=\"margin-left:15px\"> Please use the following message on your postcards: <div style=\"margin-bottom:10px;padding:10px;background-color:rgb(255,248,220);border-left:6px solid rgb(255,228,102)\">Thanks for registering as a Democrat. Henderson County Democrats have many fun and effective gatherings in the works for you and your family, as you can see from our website <a href=\"http://myhcdp.com/\" target=\"_blank\">myhcdp.com</a>.<br><br>We\'d love to see you at an event!  </div> </li> <li style=\"margin-left:15px\">You can sign the note with your first name and last initial <i>(optional)</i>.</li> <li style=\"margin-left:15px\">As I mentioned previously, it would be great if you could provide postcard stamps. But if not, the office may have some, or you could be reimbursed after you purchase some. Ask the person at the desk.</li> <li style=\"margin-left:15px\">Please mail all postcards no later than the <b>end of ${DATE \"MMMM\" +2W}</b>.</li> <li style=\"margin-left:15px\">Finally, please email me when you are finished.</li> </ol> <p>Thanks for all your efforts!</p> <div dir=\"ltr\" class=\"gmail_signature\" data-lt-sig=\"1\">  <span style=\"color:blue;\">John Costanzo <br>Henderson County Democrats<br>Postcard Drive Coordinator</span>  </div> <br clear=\"all\">",
        ";pcfu": "<span style=\"color:rgb(0,0,0);font-family:Georgia,serif;font-size:large;\">I\'m checking whether this is something you\'d still be interested in doing.<p>If not, I\'d be happy to remove your name from the list. Please reply to me.<p>Thanks.<p><font color=\\\"#0000ff\\\">— jc</font><p></span>",
        ";pcr": "<style type=\"text/css\">div, li, p {font-size:large;}</style>Henderson County Democrats postcard drive reminder<p>As a reminder, we were looking for your assigned postcards to be sent out by the end of <span style=\"color:red; font-weight: bold;\">${DATE \"MMMM\"}</span> and to email me when you have completed this.<p>If you are having difficulties sending them out, please let me know.<p>And thanks for all you do!",
        ";pig": "<img src=\"https://em-content.zobj.net/source/skype/289/pig_1f416.png\" width=\"66\" height=\"66\" alt=\"Pig on Skype Emoticons 1.2\"/>",
        ";pointd": "<span style=\"font-size: x-large;\">👇</span>",
        ";pointl": "<span style=\"font-size: x-large;\">👈</span>",
        ";pointr": "<span style=\"font-size: x-large;\">👉</span>",
        ";pointu": "<span style=\"font-size: x-large;\">👆</span>",
        ";pray": "<img src=\"https://www.pikpng.com/pngl/m/246-2463960_praying-hands-prayer-emoji-yellow-joint-png-image.png\" width=\"42\" height=\"42\" alt=\"Angry Face on Skype Emoticons 1.2\"/>",
        ";redflag": "<img src=\"https://www.pngrepo.com/png/289489/512/red-flag.png\" width=\"42\" height=\"42\" alt=\"Red Flag\"/>",
        ";roll": "<img src=\"https://gifdb.com/images/high/eye-roll-emoji-singing-cartoon-animation-ixx9s6eqp7vh86cz.gif\" width=\"42\" height=\"42\"  alt=\"Eye Roll Emoji GIFs | GIFDB.com\"/>",
        ";reg": "®",
        ";rro": "<a href=\"https://oapff.org/wp-content/uploads/2024/03/Roberts-Rules-of-Order-Newly-Revised-12th-Edt.pdf\">Roberts Rules of Order</a>",
        ";sad": "<img src=\"https://em-content.zobj.net/source/skype/289/pensive-face_1f614.png\" width=\"42\" height=\"42 alt=\"Pensive Face on Skype Emoticons 1.2\"/>",
        ";scared": "<img src=\"https://em-content.zobj.net/source/skype/289/fearful-face_1f628.png\"width=\"42\" height=\"42\"  alt=\"Fearful Face on Skype Emoticons 1.2\"/>",
        ";shrug": "<img src=\"https://em-content.zobj.net/source/skype/289/man-shrugging_1f937-200d-2642-fe0f.png\" width=\"64\" height=\"64\" alt=\"Man Shrugging on Skype Emoticons 1.2\"/>",
        ";smile": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/smiling-face-with-smiling-eyes_1f60a.gif\" width=\"42\" height=\"42\" alt=\"Smiling Face with Smiling Eyes on Noto Color Emoji, Animated 14.0\"/>",
        ";smirk": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/smirking-face_1f60f.gif\" width=\"42\" height=\"42\" alt=\"Smirking Face on Noto Color Emoji, Animated 14.0\"/>",
        ";ta3": "#align(center)[<p>#warm-table(<p>  columns: 3,<p>  [], [], [],<p>  [], [], [],<p>  [], [], [],<p>  [], [], [],<p>  [], [], [],<p>)<p>]",
        ";ta4": "#align(center)[<p>#warm-table(<p>  columns: 4,<p>  [], [], [], [],<p>  [], [], [], [],<p>  [], [], [], [],<p>  [], [], [], [],<p>  [], [], [], [],<p>)<p>]",
        ";ta5": "#align(center)[<p>#styled-table(<p>  columns: 5,<p>[], [], [], [], [],<p>[], [], [], [], [],<p>[], [], [], [], [],<p>[], [], [], [], [],<p>)<p>]",
        ";tcell": "9086420532",
        ";thanks": "<img src=\"https://i.pinimg.com/originals/db/03/b3/db03b3642db8f07c4bbc0b9ff2822ce0.png\" width=\"64\" height=\"64\" alt=\"Angry Face on Skype Emoticons 1.2\"/><p>",
        ";thinking": "<img src=\"https://em-content.zobj.net/source/microsoft-teams/337/thinking-face_1f914.png\" width=\"42\" height=\"42\" alt=\"Thinking Face on Microsoft Teams 1.0\"/>",
        ";thumbsdown": "<img src=\"https://em-content.zobj.net/source/microsoft-teams/337/thumbs-down_1f44e.png\" width=\"42\" height=\"42\" alt=\"Thumbs Down on Microsoft Teams 1.0\"/>",
        ";thumbsup": "<img src=\"https://em-content.zobj.net/source/microsoft-teams/337/thumbs-up_1f44d.png\" width=\"42\" height=\"42\" alt=\"Thumbs Up on Microsoft Teams 1.0\"/>",
        ";tip": "<img src=\"https://www.nicepng.com/png/detail/242-2425894_tip-tip-png.png\" width=\"96\" height=\"48 alt=\"Tip\"/>",
        ";tm": "&trade;",
        ";todo": "<img src=\"https://4.bp.blogspot.com/-cQ7tZ56cvfU/ThSFJgw32pI/AAAAAAAAABU/sYFMkdGNaC8/s1600/todo-manager-icon.png\" width=\"42\" height=\"42\" alt=\"To Do\"/>",
        ";visit": "<style type=\"text/css\">div, li, p {font-size:large;}</style>${CURSOR}cphaguardhouse@gmail.com<br>${VISITOR} to visit the Costanzos at 25 Bay Magnolia Court<br>John and Tracey Costanzo expect <b>${VISITOR}</b> to visit us at 25 Bay Magnolia Court on <b>${VISIT_DATE}</b>.",
        ";warn": "<span style=\"font-size: x-large;\">⚠️</span>",
        ";whistler": "<img src=\"https://gifdb.com/images/high/eye-roll-emoji-singing-cartoon-animation-ixx9s6eqp7vh86cz.gif\" width=\"42\" height=\"42\"  alt=\"Eye Roll Emoji GIFs | GIFDB.com\"/>",
        ";wink": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/winking-face_1f609.gif\" width=\"42\" height=\"42\"  alt=\"Winking Face on Noto Color Emoji, Animated 14.0\"/>",
        ";woohoo": "<span style=\"font-size: x-large;\">🎉🙌🥳</span>",
        ";woozy": "<span style=\"font-size: x-large;\">🥴</span>",
        ";wow": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/exploding-head_1f92f.gif\" width=\"42\" height=\"42\" alt=\"Exploding Head on Noto Color Emoji, Animated 14.0\"/>",
        ";yum": "<img src=\"https://em-content.zobj.net/source/noto-emoji-animations/344/face-savoring-food_1f60b.gif\" width=\"42\" height=\"42\" alt=\"Face Savoring Food on Noto Color Emoji, Animated 14.0\"/>",
    };

    let buffer = '';
    const maxKeyLength = Math.max( ...Object.keys( EXPANSIONS ).map( k => k.length ) );

    function getPreExistingAncestors( activeEl ) {
        const ancestors = new Set( );
        const sel = window.getSelection( );
        if ( !sel || !sel.rangeCount ) return ancestors;
        let curr = sel.anchorNode;
        while ( curr && curr !== activeEl ) {
            if ( curr.nodeType === Node.ELEMENT_NODE ) {
                ancestors.add( curr );
            }
            curr = curr.parentNode;
        }
        return ancestors;
    }

    function getPreExpansionFontSettings( activeEl ) {
        const sel = window.getSelection( );
        if ( !sel || !sel.rangeCount ) return null;
        let el = sel.anchorNode;
        if ( el && el.nodeType === Node.TEXT_NODE ) {
            el = el.parentNode;
        }
        if ( !el || el.nodeType !== Node.ELEMENT_NODE ) return null;
        try {
            const computed = window.getComputedStyle( el );
            return {
                color: computed.color,
                fontSize: computed.fontSize,
                fontFamily: computed.fontFamily,
                fontWeight: computed.fontWeight,
                fontStyle: computed.fontStyle
            };
        } catch ( e ) {
            return null;
        }
    }

    function applyFontSettingsToHtml( htmlContent, preSettings ) {
        if ( !preSettings ) return htmlContent;

        const styleParts = [ ];
        if ( preSettings.color ) styleParts.push( "color: " + preSettings.color + ";" );
        if ( preSettings.fontSize ) styleParts.push( "font-size: " + preSettings.fontSize + ";" );
        if ( preSettings.fontFamily ) styleParts.push( "font-family: " + preSettings.fontFamily + ";" );
        if ( preSettings.fontWeight && preSettings.fontWeight !== "normal" && preSettings.fontWeight !== "400" ) styleParts.push( "font-weight: " + preSettings.fontWeight + ";" );
        if ( preSettings.fontStyle && preSettings.fontStyle !== "normal" ) styleParts.push( "font-style: " + preSettings.fontStyle + ";" );

        const styleAttr = styleParts.length > 0 ? " style=\"" + styleParts.join( " " ) + "\"" : "";
        return "<span data-expansion-font-wrapper=\"true\"" + styleAttr + ">" + htmlContent + "</span>";
    }

    function cleanUpAddedAttributes( container ) {
        if ( !container ) return;
        const elements = container.querySelectorAll ? container.querySelectorAll( '[style], span' ) : [ ];
        const all = [ container, ...Array.from( elements ) ];

        for ( const el of all ) {
            if ( !el || !el.style ) continue;

            if ( el.getAttribute && ( el.getAttribute( 'data-expansion-font-wrapper' ) === 'true' || el.getAttribute( 'data-post-expansion-font' ) === 'true' ) ) {
                continue;
            }

            let styleStr = el.getAttribute( 'style' ) || '';

            if ( styleStr ) {
                if ( el.style.backgroundColor === 'transparent' || styleStr.includes( 'background-color: transparent' ) || styleStr.includes( 'background-color:transparent' ) || styleStr.includes( 'background-color: rgba(0, 0, 0, 0)' ) ) {
                    el.style.backgroundColor = '';
                }

                if ( el.style.fontSize === 'small' || styleStr.includes( 'font-size: small' ) || styleStr.includes( 'font-size:small' ) ) {
                    el.style.fontSize = '';
                }

                let newStyle = el.getAttribute( 'style' ) || '';
                if ( !newStyle.trim( ) || newStyle.trim( ) === ';' ) {
                    el.removeAttribute( 'style' );
                }
            }

            if ( el.tagName === 'SPAN' && !el.attributes.length ) {
                const parent = el.parentNode;
                if ( parent ) {
                    while ( el.firstChild ) {
                        parent.insertBefore( el.firstChild, el );
                    }
                    parent.removeChild( el );
                }
            }
        }
    }

    function ensureCursorAfterExpandedText( preExistingAncestors, preSettings ) {
        const activeEl = document.activeElement;
        if ( !activeEl ) return;

        if ( activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' ) {
            return;
        }

        cleanUpAddedAttributes( activeEl );

        const sel = window.getSelection( );
        if ( !sel || !sel.rangeCount ) return;

        let range = sel.getRangeAt( 0 );
        let node = range.endContainer;
        let offset = range.endOffset;

        // If selection is already inside an existing data-post-expansion-font span, reuse it
        let existingPostSpan = null;
        let currNode = node.nodeType === Node.TEXT_NODE ? node.parentNode : node;
        while ( currNode && currNode !== activeEl ) {
            if ( currNode.nodeType === Node.ELEMENT_NODE && currNode.getAttribute && currNode.getAttribute( 'data-post-expansion-font' ) === 'true' ) {
                existingPostSpan = currNode;
                break;
            }
            currNode = currNode.parentNode;
        }

        if ( existingPostSpan ) {
            let zNode = existingPostSpan.lastChild;
            if ( !zNode || zNode.nodeType !== Node.TEXT_NODE ) {
                zNode = document.createTextNode( '\u200B' );
                existingPostSpan.appendChild( zNode );
            }
            const newRange = document.createRange( );
            newRange.setStart( zNode, zNode.textContent.length );
            newRange.collapse( true );
            sel.removeAllRanges( );
            sel.addRange( newRange );
            return;
        }

        // Find the last content leaf node / element of the selection
        let targetNode = null;
        if ( node.nodeType === Node.TEXT_NODE ) {
            targetNode = node;
        } else if ( node.nodeType === Node.ELEMENT_NODE ) {
            if ( offset > 0 && node.childNodes[ offset - 1 ] ) {
                targetNode = node.childNodes[ offset - 1 ];
            } else if ( node.lastChild ) {
                targetNode = node.lastChild;
            } else {
                targetNode = node;
            }
        }

        if ( !targetNode ) return;

        // Trace down to the deepest last child if targetNode is an element
        while ( targetNode && targetNode.nodeType === Node.ELEMENT_NODE && targetNode.lastChild ) {
            targetNode = targetNode.lastChild;
        }

        let curr = targetNode.nodeType === Node.TEXT_NODE ? targetNode.parentNode : targetNode;
        let highestExpansionInlineToExit = null;

        while ( curr && curr !== activeEl ) {
            if ( preExistingAncestors && preExistingAncestors.has( curr ) ) {
                break;
            }
            if ( curr.nodeType === Node.ELEMENT_NODE ) {
                highestExpansionInlineToExit = curr;
            }
            curr = curr.parentNode;
        }

        let parentContainer = null;
        let insertAfterNode = null;

        if ( highestExpansionInlineToExit ) {
            parentContainer = highestExpansionInlineToExit.parentNode;
            insertAfterNode = highestExpansionInlineToExit;
        } else if ( targetNode.nodeType === Node.TEXT_NODE ) {
            parentContainer = targetNode.parentNode;
            insertAfterNode = targetNode;
        } else {
            parentContainer = targetNode;
            insertAfterNode = null;
        }

        if ( !parentContainer ) return;

        // Build the post-expansion span carrying pre-expansion font styles
        const postSpan = document.createElement( 'span' );
        postSpan.setAttribute( 'data-post-expansion-font', 'true' );
        if ( preSettings ) {
            if ( preSettings.color ) postSpan.style.color = preSettings.color;
            if ( preSettings.fontSize ) postSpan.style.fontSize = preSettings.fontSize;
            if ( preSettings.fontFamily ) postSpan.style.fontFamily = preSettings.fontFamily;
            if ( preSettings.fontWeight && preSettings.fontWeight !== 'normal' && preSettings.fontWeight !== '400' ) postSpan.style.fontWeight = preSettings.fontWeight;
            if ( preSettings.fontStyle && preSettings.fontStyle !== 'normal' ) postSpan.style.fontStyle = preSettings.fontStyle;
        }

        const zeroWidthNode = document.createTextNode( '\u200B' );
        postSpan.appendChild( zeroWidthNode );

        if ( insertAfterNode && insertAfterNode.parentNode === parentContainer ) {
            if ( insertAfterNode.nextSibling ) {
                parentContainer.insertBefore( postSpan, insertAfterNode.nextSibling );
            } else {
                parentContainer.appendChild( postSpan );
            }
        } else {
            parentContainer.appendChild( postSpan );
        }

        const newRange = document.createRange( );
        newRange.setStart( zeroWidthNode, 1 );
        newRange.collapse( true );
        sel.removeAllRanges( );
        sel.addRange( newRange );
    }

    const CURSOR_MARKER = '${CURSOR}';

    function moveToPrevious( node, root ) {
        let curr = node;
        while ( curr && curr !== root && !curr.previousSibling ) {
            curr = curr.parentNode;
        }
        if ( !curr || curr === root ) return null;
        return curr.previousSibling;
    }

    function findPrecedingTextNode( root, node, offset ) {
        if ( node.nodeType === Node.TEXT_NODE && offset > 0 ) {
            return {
                textNode: node,
                endOffset: offset
            };
        }
        let curr = ( node.nodeType === Node.ELEMENT_NODE && offset > 0 ) ?
            node.childNodes[ offset - 1 ] :
            moveToPrevious( node, root );

        while ( curr ) {
            if ( curr.nodeType === Node.TEXT_NODE ) {
                if ( curr.textContent.length > 0 ) {
                    return {
                        textNode: curr,
                        endOffset: curr.textContent.length
                    };
                }
                curr = moveToPrevious( curr, root );
                continue;
            }
            if ( curr.lastChild ) {
                curr = curr.lastChild;
            } else {
                curr = moveToPrevious( curr, root );
            }
        }
        return null;
    }

    const NAMED_HTML_ENTITIES = {
        nbsp: '\u00A0',
        amp: '&',
        lt: '<',
        gt: '>',
        quot: '"',
        apos: "'",
        ldquo: '“',
        rdquo: '”',
        lsquo: '‘',
        rsquo: '’',
        mdash: '—',
        ndash: '–',
        trade: '™',
        reg: '®',
        copy: '©'
    };

    function htmlToPlainText( html ) {
        return html
            .replace( /<style\b[^>]*>[\s\S]*?<\/style>/gi, '' )
            .replace( /<[^>]*>/g, '' )
            .replace( /&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, ( match, entity ) => {
                if ( entity[ 0 ] === '#' ) {
                    const code = entity[ 1 ] === 'x' || entity[ 1 ] === 'X' ?
                        parseInt( entity.slice( 2 ), 16 ) :
                        parseInt( entity.slice( 1 ), 10 );
                    return Number.isFinite( code ) ? String.fromCodePoint( code ) : match;
                }
                return Object.prototype.hasOwnProperty.call( NAMED_HTML_ENTITIES, entity ) ?
                    NAMED_HTML_ENTITIES[ entity ] :
                    match;
            } );
    }

    function getTrailingTextFromHtml( htmlWithMarker ) {
        const markerIdx = htmlWithMarker.indexOf( CURSOR_MARKER );
        if ( markerIdx === -1 ) return '';
        return htmlToPlainText( htmlWithMarker.slice( markerIdx + CURSOR_MARKER.length ) );
    }

    function isWhitespaceChar( ch ) {
        return ch === ' ' || ch === '\u00A0' || ch === '\n' || ch === '\r' || ch === '\t';
    }

    function buildNormalizedMap( segments ) {
        let normStr = '';
        const domPositions = [ ];
        let prevWasSpace = false;

        for ( const seg of segments ) {
            const {
                textNode,
                endOffset
            } = seg;
            const text = textNode.textContent;
            for ( let i = 0; i < endOffset; i++ ) {
                const ch = text[ i ];
                if ( isWhitespaceChar( ch ) ) {
                    if ( !prevWasSpace && normStr.length > 0 ) {
                        normStr += ' ';
                        domPositions.push( {
                            node: textNode,
                            offset: i
                        } );
                        prevWasSpace = true;
                    }
                } else {
                    normStr += ch;
                    domPositions.push( {
                        node: textNode,
                        offset: i
                    } );
                    prevWasSpace = false;
                }
            }
        }

        if ( normStr.endsWith( ' ' ) ) {
            normStr = normStr.slice( 0, -1 );
            domPositions.pop( );
        }

        return {
            normStr,
            domPositions
        };
    }

    function placeCursorBeforeTrailingChars( trailingText ) {
        const activeEl = document.activeElement;
        if ( !activeEl || activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' ) {
            return;
        }

        cleanUpAddedAttributes( activeEl );

        const sel = window.getSelection( );
        if ( !sel || !sel.rangeCount ) return;

        const normalizedTrailing = trailingText.replace( /[\s\u00A0]+/g, ' ' ).trim( );
        if ( !normalizedTrailing ) return;

        const range = sel.getRangeAt( 0 );
        let searchNode = range.endContainer;
        let searchOffset = range.endOffset;
        const segments = [ ];
        let collectedLen = 0;
        const maxCollect = trailingText.length + 20;

        while ( collectedLen < maxCollect ) {
            const found = findPrecedingTextNode( activeEl, searchNode, searchOffset );
            if ( !found ) break;

            segments.push( found );
            collectedLen += found.endOffset;
            searchNode = found.textNode;
            searchOffset = 0;
        }

        if ( !segments.length ) return;
        segments.reverse( );

        const {
            normStr,
            domPositions
        } = buildNormalizedMap( segments );

        let matchIdx = -1;
        if ( normStr.endsWith( normalizedTrailing ) ) {
            matchIdx = normStr.length - normalizedTrailing.length;
        } else if ( normalizedTrailing.length > 24 ) {
            const anchor = normalizedTrailing.slice( 0, 24 );
            matchIdx = normStr.indexOf( anchor );
        }

        if ( matchIdx !== -1 && domPositions[ matchIdx ] ) {
            const pos = domPositions[ matchIdx ];
            const newRange = document.createRange( );
            newRange.setStart( pos.node, pos.offset );
            newRange.collapse( true );
            sel.removeAllRanges( );
            sel.addRange( newRange );
        }
    }

    function triggerNativePaste( htmlContent, triggerLength ) {
        const activeEl = document.activeElement;
        const hasCursorMarker = htmlContent.includes( CURSOR_MARKER );
        let cleanHtml = htmlContent;
        let trailingText = '';
        let trailingPlainText = '';

        if ( hasCursorMarker ) {
            const plainBeforeStrip = htmlContent.replace( /<[^>]*>/g, '' );
            const markerIdx = plainBeforeStrip.indexOf( CURSOR_MARKER );
            if ( markerIdx !== -1 ) {
                trailingPlainText = plainBeforeStrip.slice( markerIdx + CURSOR_MARKER.length );
            }
            trailingText = getTrailingTextFromHtml( htmlContent );
            cleanHtml = htmlContent.replace( CURSOR_MARKER, '' );
        }

        if ( activeEl && ( activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' ) ) {
            const start = activeEl.selectionStart;
            const end = activeEl.selectionEnd;
            const val = activeEl.value;
            const charsToDelete = triggerLength - 1;
            const plainText = cleanHtml.replace( /<[^>]*>/g, '' );
            const newStart = Math.max( 0, start - charsToDelete );
            activeEl.value = val.slice( 0, newStart ) + plainText + val.slice( end );
            const cursorOffset = hasCursorMarker ? plainText.length - trailingPlainText.length : plainText.length;
            const newPos = newStart + Math.max( 0, cursorOffset );
            activeEl.setSelectionRange( newPos, newPos );
            return;
        }

        const preExistingAncestors = getPreExistingAncestors( activeEl );
        const preSettings = getPreExpansionFontSettings( activeEl );
        const styledHtml = applyFontSettingsToHtml( cleanHtml, preSettings );

        // 1. Clear the trigger text (;lin) from the screen
        const charsToDelete = triggerLength - 1; // Last char was blocked via preventDefault
        for ( let i = 0; i < charsToDelete; i++ ) {
            document.execCommand( 'delete', false, null );
        }

        // 2. Create a custom PasteEvent payload carrying HTML
        const pasteEvent = new ClipboardEvent( 'paste', {
            bubbles: true,
            cancelable: true,
            dataType: 'text/html',
            data: styledHtml
        } );

        // 3. Override clipboardData getter so rich text editors read the HTML payload
        Object.defineProperty( pasteEvent, 'clipboardData', {
            value: {
                getData: ( type ) => {
                    if ( type === 'text/html' ) return styledHtml;
                    if ( type === 'text/plain' ) return styledHtml.replace( /<[^>]*>/g, '' );
                    return '';
                },
                types: [ 'text/html', 'text/plain' ]
            }
        } );

        // 4. Dispatch directly to the focused input/editable element
        let isHandled = false;
        if ( activeEl ) {
            isHandled = !activeEl.dispatchEvent( pasteEvent );
        }

        if ( !isHandled ) {
            const sel = window.getSelection( );
            if ( sel && sel.rangeCount ) {
                const range = sel.getRangeAt( 0 );
                range.deleteContents( );
                const fragment = range.createContextualFragment( styledHtml );
                const lastNode = fragment.lastChild;
                range.insertNode( fragment );
                if ( lastNode ) {
                    const newRange = document.createRange( );
                    newRange.setStartAfter( lastNode );
                    newRange.collapse( true );
                    sel.removeAllRanges( );
                    sel.addRange( newRange );
                }
            } else {
                document.execCommand( 'insertHTML', false, styledHtml );
            }
        }

        if ( hasCursorMarker && trailingText ) {
            placeCursorBeforeTrailingChars( trailingText );
            setTimeout( ( ) => placeCursorBeforeTrailingChars( trailingText ), 0 );
        } else {
            ensureCursorAfterExpandedText( preExistingAncestors, preSettings );
            setTimeout( ( ) => ensureCursorAfterExpandedText( preExistingAncestors, preSettings ), 0 );
        }
    }

    const TEMPLATE_TOKEN_REGEX = /\$\{([^{}]+)\}/g;

    function isReservedTemplateToken( tokenName ) {
        return tokenName === 'CURSOR' || tokenName === 'DATE' || /^DATE\s/.test( tokenName );
    }

    function resolveTemplateTokens( html ) {
        const tokenNames = [ ];
        const seen = new Set( );

        for ( const match of html.matchAll( TEMPLATE_TOKEN_REGEX ) ) {
            const tokenName = match[ 1 ];
            if ( isReservedTemplateToken( tokenName ) || seen.has( tokenName ) ) {
                continue;
            }
            seen.add( tokenName );
            tokenNames.push( tokenName );
        }

        if ( tokenNames.length === 0 ) {
            return html;
        }

        const values = new Map( );
        for ( const tokenName of tokenNames ) {
            const value = window.prompt( `Enter value for ${tokenName}:` );
            if ( value === null ) {
                return null;
            }
            values.set( tokenName, value );
        }

        return html.replace( TEMPLATE_TOKEN_REGEX, ( match, tokenName ) => {
            return values.has( tokenName ) ? values.get( tokenName ) : match;
        } );
    }

    window.addEventListener( 'keydown', ( e ) => {
        if ( e.key.length > 1 && e.key !== 'Backspace' ) return;

        if ( e.key === 'Backspace' ) {
            buffer = buffer.slice( 0, -1 );
            return;
        }

        buffer += e.key;

        if ( buffer.length > maxKeyLength ) {
            buffer = buffer.slice( -maxKeyLength );
        }

        for ( const [ trigger, html ] of Object.entries( EXPANSIONS ) ) {
            if ( buffer.endsWith( trigger ) ) {
                e.preventDefault( );
                buffer = '';
                const expandedHtml = resolveTemplateTokens( html );
                if ( expandedHtml !== null ) {
                    triggerNativePaste( expandedHtml, trigger.length );
                }
                break;
            }
        }
    }, true );
} )( );

// Local Variables:
// time-stamp-line-limit: 20
// time-stamp-format: "%Y-%02m-%02d_%02H-%02M"
// time-stamp-active: t
// time-stamp-start: "^//[ 	]*@version[ 	]+"
// time-stamp-end: "$"
// End:
