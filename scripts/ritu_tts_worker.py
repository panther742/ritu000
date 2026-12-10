#!/usr/bin/env python3
"""
RITU SOVEREIGN NATURAL HUMAN GIRL VOICE WORKER (100% Local — Zero External API)

Fixes ALL unnatural speech issues:
1. ZERO Emoji / Symbol / Markdown Reading: Strips every Unicode Extended_Pictographic emoji,
   variation selector, dingbat, symbol, markdown (`**`, `#`, `` ` ``), URL, and bracket BEFORE
   phonemization so Ritu NEVER speaks emoji names ("chamakdar taare", "ghanti", "muskati", "tarankan")!
2. Crisp, Clear Word Articulation:
   - Expanded 500+ Hinglish + Indian-English word dictionary (`ekdum` -> `एकदम`, `chala` -> `चला`,
     `artificial` -> `आर्टिफिशियल`, `intelligence` -> `इंटेलिजेंस`, `arijit` -> `अरिजित`, `singh` -> `सिंह`)
   - Smart Roman -> Devanagari fallback (`indic_transliteration` + Hindi schwa deletion) for ANY
     unknown word in a Hinglish sentence so eSpeak NEVER switches mid-sentence to `(en)...(hi)`!
   - Math & Operator Normalizer (`3x + 12 = 45` -> `3 एक्स प्लस 12 बराबर 45`, `%` -> `परसेंट`).
3. 100% Unaltered Studio Human Timbre:
   - Pure Native Hindi Female Speaker (`hf_alpha`) at relaxed human cadence (`0.98x`).
   - Removed artificial nonlinear `tanh` distortion and heavy low-pass muffling so consonants
     (`क`, `त`, `प`, `स`, `श`) stay crystal-clear and natural like a real microphone recording!
"""

import sys
import os
import re
import json
import base64
import struct
import unicodedata
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate

# 1. Comprehensive Hinglish + Common Spoken English Words -> Exact Natural Devanagari
HINGLISH_DICT = {
    # Persona & Greetings
    "ritu": "रितु",
    "hii": "हाय",
    "hiii": "हाय",
    "hi": "हाय",
    "hey": "हे",
    "heyy": "हे",
    "heyyy": "हे",
    "hello": "हेलो",
    "hlw": "हेलो",
    "hlo": "हेलो",
    "namaste": "नमस्ते",
    "namaskar": "नमस्कार",
    "bye": "बाय",
    "byee": "बाय",
    "byeee": "बाय",
    "okay": "ओके",
    "ok": "ओके",
    "okk": "ओके",
    "okkii": "ओके",
    "done": "डन",
    "yay": "येय",
    "wow": "वाओ",
    "aww": "आव",
    "hehe": "हेहे",
    "haha": "हाहा",
    "hmm": "हम्म",
    "ji": "जी",
    "yaar": "यार",
    "dost": "दोस्त",
    "bhai": "भाई",
    "boss": "बॉस",

    # Pronouns
    "main": "मैं",
    "mein": "में",
    "me": "में",
    "maine": "मैंने",
    "mera": "मेरा",
    "meri": "मेरी",
    "mere": "मेरे",
    "mujhe": "मुझे",
    "mujhse": "मुझसे",
    "hum": "हम",
    "hamara": "हमारा",
    "hamare": "हमारे",
    "hamari": "हमारी",
    "humein": "हमें",
    "apna": "अपना",
    "apni": "अपनी",
    "apne": "अपने",
    "khud": "ख़ुद",
    "khudka": "ख़ुदका",
    "aap": "आप",
    "aapka": "आपका",
    "aapki": "आपकी",
    "aapke": "आपके",
    "aapse": "आपसे",
    "aapko": "आपको",
    "tum": "तुम",
    "tumhara": "तुम्हारा",
    "tumhari": "तुम्हारी",
    "tumhe": "तुम्हें",
    "is": "इस",
    "iss": "इस",
    "iska": "इसका",
    "iski": "इसकी",
    "iske": "इसके",
    "isme": "इसमें",
    "inme": "इनमें",
    "us": "उस",
    "uska": "उसका",
    "uski": "उसकी",
    "uske": "उसके",
    "unke": "उनके",
    "ye": "ये",
    "yeh": "ये",
    "wo": "वो",
    "woh": "वो",

    # Auxiliary & Core Verbs
    "hoon": "हूँ",
    "hu": "हूँ",
    "hai": "है",
    "hain": "हैं",
    "tha": "था",
    "thi": "थी",
    "the": "थे",
    "ho": "हो",
    "hota": "होता",
    "hoti": "होती",
    "hote": "होते",
    "hone": "होने",
    "hoga": "होगा",
    "hogi": "होगी",
    "huye": "हुए",
    "hua": "हुआ",
    "hui": "हुई",

    # Questions, Connectors & Postpositions
    "kya": "क्या",
    "kyu": "क्यों",
    "kyun": "क्यों",
    "kyunki": "क्योंकि",
    "kaise": "कैसे",
    "kaisi": "कैसी",
    "kaisa": "कैसा",
    "kab": "कब",
    "kabhi": "कभी",
    "kahan": "कहाँ",
    "kahin": "कहीं",
    "kaun": "कौन",
    "kaunsa": "कौनसा",
    "kaunsi": "कौनसी",
    "kaunse": "कौनसे",
    "kitna": "कितना",
    "kitni": "कितनी",
    "kitne": "कितने",
    "kis": "किस",
    "kisi": "किसी",
    "jo": "जो",
    "jisse": "जिससे",
    "jisme": "जिसमें",
    "jisko": "जिसको",
    "jahan": "जहाँ",
    "jab": "जब",
    "tab": "तब",
    "agar": "अगर",
    "aur": "और",
    "ya": "या",
    "par": "पर",
    "pe": "पे",
    "lekin": "लेकिन",
    "magar": "मगर",
    "phir": "फिर",
    "fir": "फिर",
    "toh": "तो",
    "to": "तो",
    "bhi": "भी",
    "hi": "ही",
    "ki": "की",
    "ke": "के",
    "ka": "का",
    "ko": "को",
    "se": "से",
    "ne": "ने",
    "tak": "तक",
    "liye": "लिए",
    "saath": "साथ",
    "sath": "साथ",
    "waise": "वैसे",
    "jaise": "जैसे",
    "jaisi": "जैसी",
    "jaisa": "जैसा",
    "bas": "बस",
    "sirf": "सिर्फ़",
    "bina": "बिना",
    "wala": "वाला",
    "wali": "वाली",
    "wale": "वाले",

    # Time, Place & Modifiers
    "aaj": "आज",
    "abhi": "अभी",
    "ab": "अब",
    "kal": "कल",
    "roz": "रोज़",
    "hamesha": "हमेशा",
    "turant": "तुरंत",
    "jaldi": "जल्दी",
    "aksar": "अक्सर",
    "yahan": "यहाँ",
    "yahin": "यहीं",
    "wahan": "वहाँ",
    "wahin": "वहीं",
    "andar": "अंदर",
    "bahar": "बाहर",
    "pehle": "पहले",
    "pehla": "पहला",
    "dusra": "दूसरा",
    "dusre": "दूसरे",
    "dusri": "दूसरी",
    "baad": "बाद",
    "aage": "आगे",
    "peeche": "पीछे",
    "neeche": "नीचे",
    "upar": "ऊपर",
    "aas": "आस",
    "paas": "पास",
    "charon": "चारों",
    "taraf": "तरफ़",
    "kuch": "कुछ",
    "sab": "सब",
    "sub": "सब",
    "sabse": "सबसे",
    "saare": "सारे",
    "saari": "सारी",
    "poora": "पूरा",
    "pura": "पूरा",
    "poori": "पूरी",
    "bahut": "बहुत",
    "bohot": "बहुत",
    "kaafi": "काफ़ी",
    "thoda": "थोड़ा",
    "thodi": "थोड़ी",
    "zyada": "ज़्यादा",
    "kam": "कम",
    "bada": "बड़ा",
    "badi": "बड़ी",
    "bade": "बड़े",
    "chhota": "छोटा",
    "chhoti": "छोटी",
    "chhote": "छोटे",
    "lamba": "लंबा",
    "accha": "अच्छा",
    "acha": "अच्छा",
    "acchi": "अच्छी",
    "acche": "अच्छे",
    "behtar": "बेहतर",
    "badhiya": "बढ़िया",
    "mast": "मस्त",
    "pyara": "प्यारा",
    "pyari": "प्यारी",
    "sahi": "सही",
    "theek": "ठीक",
    "thik": "ठीक",
    "bilkul": "बिल्कुल",
    "ekdam": "एकदम",
    "ekdum": "एकदम",
    "zaroor": "ज़रूर",
    "zaroorat": "ज़रूरत",
    "zaroori": "ज़रूरी",
    "haan": "हाँ",
    "ha": "हाँ",
    "nahi": "नहीं",
    "na": "ना",
    "mat": "मत",

    # Action Verbs & Everyday Hindi Words
    "baat": "बात",
    "baatein": "बातें",
    "kaam": "काम",
    "din": "दिन",
    "raat": "रात",
    "subah": "सुबह",
    "shaam": "शाम",
    "samay": "समय",
    "waqt": "वक़्त",
    "tarikh": "तारीख़",
    "baje": "बजे",
    "ghante": "घंटे",
    "saal": "साल",
    "mahine": "महीने",
    "hafte": "हफ़्ते",
    "sawal": "सवाल",
    "jawab": "जवाब",
    "naam": "नाम",
    "dimaag": "दिमाग़",
    "dil": "दिल",
    "cheez": "चीज़",
    "cheezein": "चीज़ें",
    "cheezon": "चीज़ों",
    "tareeka": "तरीक़ा",
    "tarika": "तरीक़ा",
    "tareeke": "तरीक़े",
    "tarike": "तरीक़े",
    "bhasha": "भाषा",
    "shabdon": "शब्दों",
    "seedha": "सीधा",
    "seedhi": "सीधी",
    "seedhe": "सीधे",
    "sacchi": "सच्ची",
    "asli": "असली",
    "aasaan": "आसान",
    "aasani": "आसानी",
    "mushkil": "मुश्किल",
    "naya": "नया",
    "nayi": "नई",
    "naye": "नए",
    "purana": "पुराना",
    "mazedar": "मज़ेदार",
    "maza": "मज़ा",
    "khush": "ख़ुश",
    "khayal": "ख़याल",
    "intezaar": "इंतज़ार",
    "madad": "मदद",
    "mehnat": "मेहनत",
    "aadat": "आदत",
    "fayda": "फ़ायदा",
    "afsos": "अफ़सोस",
    "dुनिया": "दुनिया",
    "duniya": "दुनिया",
    "boliye": "बोलिए",
    "bolo": "बोलो",
    "bolun": "बोलूँ",
    "bol": "बोल",
    "bolte": "बोलते",
    "bolenge": "बोलेंगे",
    "bataiye": "बताइए",
    "batao": "बताओ",
    "batati": "बताती",
    "bata": "बता",
    "bataya": "बताया",
    "suniye": "सुनिए",
    "suno": "सुनो",
    "sun": "सुन",
    "sunao": "सुनाओ",
    "sunaoon": "सुनाऊँ",
    "dekho": "देखो",
    "dekhiye": "देखिए",
    "dekhte": "देखते",
    "dekhein": "देखें",
    "dekh": "देख",
    "dikhta": "दिखता",
    "dikhti": "दिखती",
    "dikhao": "दिखाओ",
    "samajh": "समझ",
    "samjho": "समझो",
    "samjhao": "समझाओ",
    "samajhte": "समझते",
    "samjhein": "समझें",
    "samjhaoon": "समझाऊँ",
    "socho": "सोचो",
    "soch": "सोच",
    "soche": "सोचे",
    "socha": "सोचा",
    "janna": "जानना",
    "chahte": "चाहते",
    "chahti": "चाहती",
    "chahein": "चाहें",
    "chahiye": "चाहिए",
    "pucho": "पूछो",
    "puchiye": "पूछिए",
    "puchna": "पूछना",
    "pucha": "पूछा",
    "puchte": "पूछते",
    "kar": "कर",
    "karo": "करो",
    "karein": "करें",
    "karenge": "करेंगे",
    "karni": "करनी",
    "karna": "करना",
    "karke": "करके",
    "karti": "करती",
    "karta": "करता",
    "karte": "करते",
    "karoon": "करूँ",
    "karungi": "करूँगी",
    "karwa": "करवा",
    "kiya": "किया",
    "kiye": "किए",
    "kijiye": "कीजिए",
    "diya": "दिया",
    "diye": "दिए",
    "dijiye": "दीजिए",
    "deti": "देती",
    "deta": "देता",
    "dete": "देते",
    "dega": "देगा",
    "degi": "देगी",
    "dena": "देना",
    "de": "दे",
    "do": "दो",
    "doon": "दूँ",
    "dungi": "दूँगी",
    "liya": "लिया",
    "lijiye": "लीजिए",
    "lena": "लेना",
    "lete": "लेते",
    "lungi": "लूँगी",
    "le": "ले",
    "lo": "लो",
    "rahi": "रही",
    "raha": "रहा",
    "rahe": "रहे",
    "rehna": "रहना",
    "rehta": "रहता",
    "rehti": "रहती",
    "gaya": "गया",
    "gayi": "गई",
    "gaye": "गए",
    "ja": "जा",
    "jana": "जाना",
    "jata": "जाता",
    "jati": "जाती",
    "jate": "जाते",
    "jayega": "जाएगा",
    "jayegi": "जाएगी",
    "aaya": "आया",
    "aayi": "आई",
    "aaye": "आए",
    "aata": "आता",
    "aati": "आती",
    "aate": "आते",
    "aaoge": "आओगे",
    "chalo": "चलो",
    "chaliye": "चलिए",
    "chal": "चल",
    "chala": "चला",
    "chali": "चली",
    "chalta": "चलता",
    "chalti": "चलती",
    "chalu": "चालू",
    "chalao": "चलाओ",
    "ruk": "रुक",
    "roko": "रोको",
    "banayein": "बनाएँ",
    "banaye": "बनाएँ",
    "banao": "बनाओ",
    "banaya": "बनाया",
    "bani": "बनी",
    "bana": "बना",
    "banta": "बनता",
    "banti": "बनती",
    "likh": "लिख",
    "likha": "लिखा",
    "likhe": "लिखे",
    "likho": "लिखो",
    "likhna": "लिखना",
    "padh": "पढ़",
    "padhai": "पढ़ाई",
    "seekh": "सीख",
    "seekha": "सीखा",
    "seekhne": "सीखने",
    "sikhaya": "सिखाया",
    "sikhao": "सिखाओ",
    "yaad": "याद",
    "rakhna": "रखना",
    "rakhein": "रखें",
    "rakhti": "रखती",
    "rakha": "रखा",
    "rakho": "रखो",
    "rakhungi": "रखूँगी",
    "milte": "मिलते",
    "mile": "मिले",
    "milti": "मिलती",
    "milta": "मिलता",
    "khol": "खोल",
    "kholo": "खोलो",
    "kholein": "खोलें",
    "khul": "खुल",
    "band": "बंद",
    "badha": "बढ़ा",
    "badhao": "बढ़ाओ",
    "niptayein": "निपटाएँ",
    "lagao": "लगाओ",
    "lagaoon": "लगाऊँ",
    "lagayein": "लगाएँ",
    "laga": "लगा",
    "lagi": "लगी",
    "lagta": "लगता",
    "lagti": "लगती",
    "chuno": "चुनो",
    "chunein": "चुनें",
    "uthao": "उठाओ",
    "pakad": "पकड़",
    "tod": "तोड़",
    "jod": "जोड़",
    "sakte": "सकते",
    "sakti": "सकती",
    "sakta": "सकता",
    "paya": "पाया",
    "paate": "पाते",
    "aasman": "आसमान",
    "neela": "नीला",
    "rang": "रंग",
    "hawa": "हवा",
    "suraj": "सूरज",
    "taare": "तारे",
    "barish": "बारिश",
    "samundar": "समुंदर",
    "dharti": "धरती",
    "wajah": "वजह",
    "karan": "कारण",
    "mausam": "मौसम",
    "suhana": "सुहाना",
    "paani": "पानी",
    "piyo": "पियो",
    "khana": "खाना",
    "khaya": "खाया",
    "chai": "चाय",
    "garam": "गरम",
    "thanda": "ठंडा",
    "arey": "अरे",
    "chhutkiyon": "चुटकियों",
    "ladki": "लड़की",
    "aawaz": "आवाज़",
    "awaaz": "आवाज़",
    "shandaar": "शानदार",
    "taiyar": "तैयार",
    "tayyari": "तैयारी",
    "farq": "फ़र्क़",
    "antar": "अंतर",
    "udaharan": "उदाहरण",
    "misal": "मिसाल",
    "matlab": "मतलब",
    "salah": "सलाह",
    "hukum": "हुकुम",
    "maaf": "माफ़",
    "shukriya": "शुक्रिया",
    "dhanyawad": "धन्यवाद",
    "gana": "गाना",
    "agla": "अगला",
    "pichhla": "पिछला",
    "pichla": "पिछला",
    "ek": "एक",
    "dono": "दोनों",
    "teen": "तीन",
    "chaar": "चार",
    "paanch": "पाँच",
    "das": "दस",
    "sau": "सौ",
    "hazaar": "हज़ार",
    "lakh": "लाख",
    "ahmedabad": "अहमदाबाद",
    "gujarat": "गुजरात",
    "delhi": "दिल्ली",
    "mumbai": "मुंबई",
    "india": "इंडिया",
    "bharat": "भारत",
    "arijit": "अरिजित",
    "singh": "सिंह",

    # Spoken English Words in Hinglish -> Clean Indian Devanagari Phonetics (ZERO robotic accent switch!)
    "help": "हेल्प",
    "ready": "रेडी",
    "wait": "वेट",
    "chat": "चैट",
    "code": "कोड",
    "coding": "कोडिंग",
    "clean": "क्लीन",
    "smart": "स्मार्ट",
    "super": "सुपर",
    "superb": "सुपर्ब",
    "fresh": "फ़्रेश",
    "full": "फुल",
    "energy": "एनर्जी",
    "active": "एक्टिव",
    "happy": "हैप्पी",
    "cute": "क्यूट",
    "sweet": "स्वीट",
    "chill": "चिल",
    "cool": "कूल",
    "nice": "नाइस",
    "great": "ग्रेट",
    "awesome": "ऑसम",
    "perfect": "परफ़ेक्ट",
    "best": "बेस्ट",
    "better": "बेटर",
    "fast": "फ़ास्ट",
    "slow": "स्लो",
    "easy": "इज़ी",
    "simple": "सिंपल",
    "clear": "क्लियर",
    "smooth": "स्मूद",
    "short": "शॉर्ट",
    "long": "लॉन्ग",
    "deep": "डीप",
    "high": "हाई",
    "low": "लो",
    "new": "न्यू",
    "time": "टाइम",
    "day": "डे",
    "today": "टुडे",
    "soon": "सून",
    "care": "केयर",
    "take": "टेक",
    "see": "सी",
    "you": "यू",
    "most": "मोस्ट",
    "welcome": "वेलकम",
    "mention": "मेंशन",
    "not": "नॉट",
    "thank": "थैंक",
    "thanks": "थैंक्स",
    "please": "प्लीज़",
    "sorry": "सॉरी",
    "sorted": "सॉर्टेड",
    "standby": "स्टैंडबाय",
    "explore": "एक्सप्लोर",
    "idea": "आइडिया",
    "ideas": "आइडियाज़",
    "topic": "टॉपिक",
    "concept": "कॉन्सेप्ट",
    "logic": "लॉजिक",
    "example": "एग्ज़ांपल",
    "practical": "प्रैक्टिकल",
    "basic": "बेसिक",
    "basics": "बेसिक्स",
    "core": "कोर",
    "main": "मैं",
    "point": "पॉइंट",
    "points": "पॉइंट्स",
    "notes": "नोट्स",
    "guide": "गाइड",
    "real": "रियल",
    "life": "लाइफ़",
    "daily": "डेली",
    "world": "वर्ल्ड",
    "step": "स्टेप",
    "steps": "स्टेप्स",
    "plan": "प्लान",
    "roadmap": "रोडमैप",
    "schedule": "शेड्यूल",
    "task": "टास्क",
    "tasks": "टास्क्स",
    "work": "वर्क",
    "project": "प्रोजेक्ट",
    "projects": "प्रोजेक्ट्स",
    "startup": "स्टार्टअप",
    "system": "सिस्टम",
    "systems": "सिस्टम्स",
    "platform": "प्लेटफ़ॉर्म",
    "level": "लेवल",
    "version": "वर्ज़न",
    "setup": "सेटअप",
    "control": "कंट्रोल",
    "custom": "कस्टम",
    "customization": "कस्टमाइज़ेशन",
    "app": "ऐप",
    "apps": "ऐप्स",
    "application": "एप्लिकेशन",
    "website": "वेबसाइट",
    "browser": "ब्राउज़र",
    "tab": "टैब",
    "folder": "फ़ोल्डर",
    "file": "फ़ाइल",
    "open": "ओपन",
    "close": "क्लोज़",
    "search": "सर्च",
    "play": "प्ले",
    "pause": "पॉज़",
    "stop": "स्टॉप",
    "mute": "म्यूट",
    "unmute": "अनम्यूट",
    "song": "सॉन्ग",
    "songs": "सॉन्ग्स",
    "music": "म्यूज़िक",
    "audio": "ऑडियो",
    "video": "वीडियो",
    "youtube": "यूट्यूब",
    "google": "गूगल",
    "whatsapp": "व्हाट्सऐप",
    "chrome": "क्रोम",
    "notepad": "नोटपैड",
    "calculator": "कैलकुलेटर",
    "message": "मैसेज",
    "phone": "फ़ोन",
    "mobile": "मोबाइल",
    "device": "डिवाइस",
    "battery": "बैटरी",
    "screen": "स्क्रीन",
    "screenshot": "स्क्रीनशॉट",
    "capture": "कैप्चर",
    "volume": "वॉल्यूम",
    "set": "सेट",
    "percent": "परसेंट",
    "reminder": "रिमाइंडर",
    "save": "सेव",
    "saved": "सेव्ड",
    "memories": "मेमोरीज़",
    "memory": "मेमोरी",
    "weather": "वेदर",
    "temperature": "टेम्परेचर",
    "humidity": "ह्यूमिडिटी",
    "pleasant": "सुहाना",
    "location": "लोकेशन",
    "navigation": "नेविगेशन",
    "maps": "मैप्स",
    "science": "साइंस",
    "physics": "फ़िज़िक्स",
    "math": "मैथ",
    "mathematics": "मैथमेटिक्स",
    "artificial": "आर्टिफिशियल",
    "intelligence": "इंटेलिजेंस",
    "machine": "मशीन",
    "learning": "लर्निंग",
    "neural": "न्यूरल",
    "network": "नेटवर्क",
    "algorithm": "एल्गोरिदम",
    "algorithms": "एल्गोरिदम्स",
    "python": "पाइथन",
    "react": "रिएक्ट",
    "vue": "व्यू",
    "javascript": "जावास्क्रिप्ट",
    "typescript": "टाइपस्क्रिप्ट",
    "html": "एचटीएमएल",
    "css": "सीएसएस",
    "sql": "एसक्यूएल",
    "database": "डेटाबेस",
    "server": "सर्वर",
    "local": "लोकल",
    "cloud": "क्लाउड",
    "api": "एपीआई",
    "apis": "एपीआईज़",
    "internet": "इंटरनेट",
    "wifi": "वाईफ़ाई",
    "bluetooth": "ब्लूटूथ",
    "data": "डेटा",
    "packets": "पैकेट्स",
    "fiber": "फ़ाइबर",
    "optic": "ऑप्टिक",
    "cables": "केबल्स",
    "sunlight": "सनलाइट",
    "blue": "ब्लू",
    "light": "लाइट",
    "speed": "स्पीड",
    "wavelength": "वेवलेंथ",
    "molecules": "मॉलिक्यूल्स",
    "atmosphere": "एटमॉस्फियर",
    "scatter": "स्कैटर",
    "scattering": "स्कैटरिंग",
    "rayleigh": "रेली",
    "game": "गेम",
    "games": "गेम्स",
    "snake": "स्नेक",
    "neon": "नियॉन",
    "playable": "प्लेएबल",
    "brain": "ब्रेन",
    "sovereign": "सॉवरेन",
    "mood": "मूड",
    "off": "ऑफ़",
    "break": "ब्रेक",
    "joke": "जोक",
    "riddle": "रिडल",
    "story": "स्टोरी",
    "favorite": "फ़ेवरेट",
    "digital": "डिजिटल",
    "curious": "क्यूरियस",
    "genius": "जीनियस",
    "style": "स्टाइल",
    "vibe": "वाइब",
    "energetic": "एनर्जेटिक",
    "answer": "आंसर",
    "question": "क्वेश्चन",
    "problem": "प्रॉब्लम",
    "problems": "प्रॉब्लम्स",
    "solve": "सॉल्व",
    "result": "रिज़ल्ट",
    "output": "आउटपुट",
    "input": "इनपुट",
    "interesting": "इंटरेस्टिंग",
    "option": "ऑप्शन",
    "options": "ऑप्शंस",
    "growth": "ग्रोथ",
    "choose": "चूज़",
    "start": "स्टार्ट",
    "goal": "गोल",
    "focus": "फ़ोकस",
    "check": "चेक",
    "test": "टेस्ट",
    "try": "ट्राई",
    "use": "यूज़",
    "case": "केस",
    "final": "फ़ाइनल",
    "lock": "लॉक",
    "rockstar": "रॉकस्टार",
    "water": "वॉटर",
    "coffee": "कॉफ़ी",
    "cold": "कोल्ड",
    "snacks": "स्नैक्स",
    "tasty": "टेस्टी",
    "special": "स्पेशल",
    "electricity": "इलेक्ट्रिसिटी",
}

TOKEN_RE = re.compile(r"[A-Za-z]+")
CORE_HINDI_MARKERS = {
    "main", "mein", "maine", "hoon", "hu", "hai", "hain", "kya", "kaise", "kaisi",
    "kaisa", "aap", "aapka", "aapki", "aapke", "boliye", "bolo", "batao", "bataiye",
    "mera", "meri", "mujhe", "nahi", "haan", "yahin", "karein", "karo", "namaste",
    "ji", "chalo", "dekho", "samajh", "dिया", "diya", "liya", "gaya", "gayi",
}


def strip_all_emojis_and_symbols(text: str) -> str:
    """
    100% Bulletproof Unicode Cleaner:
    Removes ALL emojis, dingbats, symbols, variation selectors, markdown stars/hashes,
    URLs, and code blocks so eSpeak NEVER speaks emoji names like 'chamakdar taare' or 'ghanti'!
    """
    # Remove fenced code blocks & URLs
    text = re.sub(r"```[\s\S]*?```", " मैंने पूरा कोड चैट में लिख दिया है। ", text)
    text = re.sub(r"https?://\S+", " लिंक ", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)

    # Remove markdown formatting characters BEFORE phonemizer sees them
    text = re.sub(r"[*_`#~>|•«»\"“”‘’()\[\]{}]", " ", text)

    # Filter character-by-character using Unicode categories:
    # Drop all 'So' (Symbol, other — emojis, dingbats, icons), 'Sk', 'Cs', 'Cf', 'Co'
    cleaned_chars = []
    for ch in text:
        cat = unicodedata.category(ch)
        cp = ord(ch)
        if cat in ("So", "Sk", "Cs", "Cf", "Co"):
            cleaned_chars.append(" ")
            continue
        # Also block Emoji ranges in SMP & BMP Miscellaneous Symbols/Dingbats
        if (
            0x1F000 <= cp <= 0x1FAFF
            or 0x2600 <= cp <= 0x27BF
            or 0x2300 <= cp <= 0x23FF
            or 0x2B00 <= cp <= 0x2BFF
            or 0xFE00 <= cp <= 0xFE0F
            or cp == 0x200D
        ):
            cleaned_chars.append(" ")
            continue
        cleaned_chars.append(ch)

    out = "".join(cleaned_chars)

    # Convert math operators cleanly so eSpeak speaks natural words instead of symbol names
    out = re.sub(r"(\d)\s*([A-Za-z])\b", r"\1 \2", out)
    out = out.replace("+", " प्लस ")
    out = out.replace("=", " बराबर ")
    out = out.replace("%", " परसेंट ")
    out = re.sub(r"(?<=\d)\s*-\s*(?=\d)", " माइनस ", out)
    out = re.sub(r"—|–|\.\.\.|…", ", ", out)
    out = re.sub(r"[:;/\\]", ", ", out)
    out = re.sub(r"!{2,}", "!", out)
    out = re.sub(r"\?{2,}", "?", out)
    out = re.sub(r"\s{2,}", " ", out).strip()
    return out


def fallback_roman_to_devanagari(word: str) -> str:
    """
    Phonetic fallback for any unlisted word inside a Hinglish sentence so eSpeak NEVER
    emits jarring `(en)...(hi)` accent switches!
    """
    w = word.lower()
    if len(w) == 1:
        letter_map = {
            "x": "एक्स", "y": "वाई", "z": "ज़ेड", "a": "ए", "b": "बी", "c": "सी",
            "n": "एन", "k": "के", "o": "ओ",
        }
        return letter_map.get(w, w)

    # Light phonetic normalization to ITRANS for clean Devanagari conversion
    it = w
    it = it.replace("sh", "sh").replace("chh", "Ch").replace("ch", "ch")
    it = it.replace("aa", "A").replace("ee", "I").replace("oo", "U")
    it = it.replace("ph", "f").replace("w", "v").replace("z", "j")
    if it.endswith("a") and len(it) > 2:
        it = it[:-1] + "A"
    elif it.endswith("i") and len(it) > 2:
        it = it[:-1] + "I"
    elif it.endswith("e") and len(it) > 2:
        it = it[:-1]

    try:
        dev = transliterate(it, sanscript.ITRANS, sanscript.DEVANAGARI)
        # Apply natural Hindi final schwa deletion (remove trailing halant ्)
        if dev.endswith("्"):
            dev = dev[:-1]
        return dev
    except Exception:
        return word


def prepare_natural_speech(raw_text: str) -> tuple[str, str]:
    cleaned = strip_all_emojis_and_symbols(raw_text)
    if not cleaned:
        return "", "hi"

    tokens = [t.lower() for t in TOKEN_RE.findall(cleaned)]
    has_devanagari = bool(re.search(r"[\u0900-\u097F]", cleaned))
    is_hinglish = has_devanagari or any(t in CORE_HINDI_MARKERS for t in tokens)

    if not is_hinglish and len(tokens) <= 5 and any(
        t in {"hi", "hii", "hiii", "hey", "heyy", "hello", "okay", "ok", "done", "bye", "byeee", "thanks"}
        for t in tokens
    ):
        is_hinglish = True

    if not is_hinglish:
        return cleaned, "en-us"

    def repl(match: re.Match) -> str:
        word = match.group(0)
        low = word.lower()
        if low == "hi" and match.start() == 0:
            return "हाय"
        if low in HINGLISH_DICT:
            return HINGLISH_DICT[low]
        return fallback_roman_to_devanagari(word)

    dev_text = TOKEN_RE.sub(repl, cleaned)
    dev_text = re.sub(r"\s{2,}", " ", dev_text).strip()
    return dev_text, "hi"


def clean_natural_studio_trim(audio: np.ndarray, sr: int = 24000) -> np.ndarray:
    """
    Pure, unaltered neural waveform output — NO nonlinear distortion, NO muffling EQ!
    Only removes DC offset, trims dead edge silence, normalizes peak cleanly, and applies
    micro 12ms cosine fade-in/out so every word sounds crisp and real!
    """
    if audio.size < 200:
        return audio

    x = audio.astype(np.float32)
    x = x - float(np.mean(x))

    abs_x = np.abs(x)
    peak = float(np.max(abs_x)) if x.size > 0 else 0.0
    if peak > 0.004:
        idx = np.where(abs_x > peak * 0.012)[0]
        if idx.size > 0:
            s_i = max(0, int(idx[0]) - int(0.03 * sr))
            e_i = min(x.size, int(idx[-1]) + int(0.08 * sr))
            x = x[s_i:e_i]
            peak = float(np.max(np.abs(x)))

        if peak > 0.004:
            x = x * (0.86 / peak)

    fade_in = min(int(0.012 * sr), x.size // 6)
    fade_out = min(int(0.020 * sr), x.size // 6)
    if fade_in > 4:
        x[:fade_in] *= (0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fade_in)))).astype(np.float32)
    if fade_out > 4:
        x[-fade_out:] *= (0.5 * (1.0 + np.cos(np.linspace(0, np.pi, fade_out)))).astype(np.float32)

    return x


def encode_wav_pcm16(samples: np.ndarray, sample_rate: int = 24000) -> bytes:
    clipped = np.clip(samples, -1.0, 1.0)
    pcm16 = (clipped * 32767.0).astype(np.int16)
    data_bytes = pcm16.tobytes()
    num_bytes = len(data_bytes)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + num_bytes,
        b"WAVE",
        b"fmt ",
        16,
        1,
        1,
        sample_rate,
        sample_rate * 2,
        2,
        16,
        b"data",
        num_bytes,
    )
    return header + data_bytes


def encode_pcm16_raw(samples: np.ndarray) -> bytes:
    clipped = np.clip(samples, -1.0, 1.0)
    pcm16 = (clipped * 32767.0).astype(np.int16)
    return pcm16.tobytes()


def main():
    model_dir = os.path.join(os.getcwd(), "models", "kokoro")
    model_path = os.path.join(model_dir, "model_quantized.onnx")
    voices_path = os.path.join(model_dir, "voices.bin")

    if not os.path.exists(voices_path):
        spk_dir = os.path.join(model_dir, "speakers")
        arrays = {}
        for name in ("hf_alpha", "hf_beta", "af_heart", "hm_omega", "am_fenrir"):
            bin_file = os.path.join(spk_dir, f"{name}.bin")
            if os.path.exists(bin_file):
                arrays[name] = np.fromfile(bin_file, dtype="<f4").reshape(510, 1, 256)
        if arrays:
            with open(voices_path, "wb") as vf:
                np.savez_compressed(vf, **arrays)

    so = ort.SessionOptions()
    so.intra_op_num_threads = 4
    so.inter_op_num_threads = 1
    so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

    sess = ort.InferenceSession(model_path, so, providers=["CPUExecutionProvider"])
    kokoro = Kokoro.from_session(sess, voices_path)
    v = kokoro.voices

    # PERMANENT LOCKED RITU SIGNATURE VOICE:
    # Always uses exact Kokoro-82M `hf_alpha` speaker embedding at 0.97x across ALL languages (Hindi, Hinglish, English)
    # so Ritu's voice NEVER changes mid-conversation or across prompts!
    locked_ritu_voice = (v["hf_alpha"], 0.97)
    voice_profiles = {
        "RituCute15": locked_ritu_voice,
        "Aoede": locked_ritu_voice,
        "Kore": locked_ritu_voice,
        "Zephyr": locked_ritu_voice,
        "Puck": locked_ritu_voice,
        "Charon": locked_ritu_voice,
        "Fenrir": locked_ritu_voice,
    }

    warm_style, warm_speed = locked_ritu_voice
    kokoro.create("नमस्ते!", voice=warm_style, speed=warm_speed, lang="hi")

    sys.stdout.write(json.dumps({"type": "ready"}) + "\n")
    sys.stdout.flush()

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req = {}
        try:
            req = json.loads(line)
            req_id = req.get("id", "")
            raw_text = req.get("text", "").strip()
            voice_id = req.get("voiceId", "RituCute15")
            fmt = req.get("format", "wav")

            style_vec, speed_val = voice_profiles.get(voice_id, locked_ritu_voice)
            prepared_text, use_lang = prepare_natural_speech(raw_text)

            if not prepared_text:
                silence = np.zeros(1200, dtype=np.float32)
                raw_bytes = encode_pcm16_raw(silence) if fmt == "pcm" else encode_wav_pcm16(silence, 24000)
                sys.stdout.write(json.dumps({"id": req_id, "ok": True, "audioBase64": base64.b64encode(raw_bytes).decode("ascii"), "sampleRate": 24000, "durationSec": 0.05}) + "\n")
                sys.stdout.flush()
                continue

            # ALWAYS keep exact `hf_alpha` speaker vector even for `en-us` English IPA so the voice identity stays 100% identical!
            active_style = style_vec

            audio, sr = kokoro.create(
                prepared_text,
                voice=active_style,
                speed=speed_val,
                lang=use_lang,
            )
            audio = np.asarray(audio, dtype=np.float32).flatten()
            audio = np.nan_to_num(audio, nan=0.0, posinf=0.0, neginf=0.0)
            audio = clean_natural_studio_trim(audio, sr)

            raw_bytes = encode_pcm16_raw(audio) if fmt == "pcm" else encode_wav_pcm16(audio, sr)
            b64 = base64.b64encode(raw_bytes).decode("ascii")

            sys.stdout.write(
                json.dumps(
                    {
                        "id": req_id,
                        "ok": True,
                        "audioBase64": b64,
                        "sampleRate": sr,
                        "durationSec": round(float(audio.size) / float(sr), 2),
                    }
                )
                + "\n"
            )
            sys.stdout.flush()
        except Exception as e:
            sys.stdout.write(
                json.dumps(
                    {
                        "id": req.get("id", "") if isinstance(req, dict) else "",
                        "ok": False,
                        "error": str(e),
                    }
                )
                + "\n"
            )
            sys.stdout.flush()


if __name__ == "__main__":
    main()
