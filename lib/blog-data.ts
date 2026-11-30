export type BlogSection = {
  heading?: string
  paragraphs?: string[]
  bullets?: { label?: string; text: string }[]
}

export type BlogPost = {
  slug: string
  category: string
  readTime: string
  publishedLabel: string
  title: string
  description: string
  image: string
  alt: string
  author: string
  sections: BlogSection[]
  disclaimer?: string
}

export const blogCategories = [
  "All",
  "Kidney & Urology",
  "Liver & Digestive",
  "Heart & Lifestyle",
] as const

export const blogPosts: BlogPost[] = [
  {
    slug: "homeopathic-approaches-to-kidney-stone-removal-a-natural-path-to-relief",
    category: "Kidney & Urology",
    readTime: "6 min read",
    publishedLabel: "Educational Guide",
    title:
      "Homeopathic Approaches to Kidney Stone Removal: A Natural Path to Relief",
    description:
      "Kidney stones can be a painful and challenging condition, and many individuals seek natural, holistic support to manage discomfort, assist stone passage, and help prevent recurrence.",
    image: "/images/services/kidney-ailments.jpg",
    alt: "Homeopathic approaches to kidney stone relief and renal care",
    author: "Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.)",
    sections: [
      {
        paragraphs: [
          "Kidney stones can be a painful and challenging condition, and many individuals seek alternative and supportive approaches to manage and dissolve these stones. Homeopathy, a system of medicine based on individualized natural remedies, offers a holistic path to supporting urinary comfort and addressing recurrence tendencies.",
        ],
      },
      {
        heading: "Understanding Kidney Stones",
        paragraphs: [
          "Kidney stones are hard mineral and salt deposits that form in the kidneys. They vary in size and composition, including calcium oxalate, uric acid, struvite, and cystine stones. While conventional care may involve medications or procedural intervention when necessary, homeopathy offers a personalized, gentle approach alongside medical monitoring.",
        ],
      },
      {
        heading: "Common Symptoms of Kidney Stones",
        paragraphs: [
          "Symptoms vary depending on stone size, location, and whether urinary flow is obstructed:",
        ],
        bullets: [
          {
            label: "Severe Pain (Renal Colic)",
            text: "Sharp, wave-like pain in the back or side below the ribs that may shift or radiate toward the lower abdomen and groin.",
          },
          {
            label: "Hematuria (Blood in Urine)",
            text: "Pink, red, or brownish urine caused by the stone irritating the lining of the urinary tract.",
          },
          {
            label: "Frequent or Painful Urination",
            text: "A persistent urge to urinate—often noticeable at night—or a burning sensation during or at the end of urination.",
          },
          {
            label: "Nausea & Vomiting",
            text: "Often accompanies intense pain or indicates urinary tract irritation.",
          },
          {
            label: "Cloudy Urine, Fever, or Difficulty Urinating",
            text: "Cloudy or foul-smelling urine, weak stream, or fever and chills (which require prompt medical evaluation for possible infection).",
          },
        ],
      },
      {
        heading: "How Homeopathy Works & Commonly Considered Remedies",
        paragraphs: [
          "Homeopathy is guided by the principle of individualized care—matching remedies to a person’s complete symptom pattern and health history. Always consult a qualified practitioner before starting any remedy:",
        ],
        bullets: [
          {
            label: "Berberis Vulgaris",
            text: "Often considered for sharp, shooting pain radiating from the kidneys toward the bladder or urethra with urinary discomfort.",
          },
          {
            label: "Cantharis",
            text: "Commonly evaluated when there is intense burning pain during urination or a sensation of incomplete bladder emptying.",
          },
          {
            label: "Lycopodium",
            text: "Frequently chosen for right-sided kidney or abdominal discomfort accompanied by digestive sluggishness.",
          },
          {
            label: "Sarsaparilla",
            text: "Considered when severe urinary discomfort occurs alongside frequent urges and pain toward the end of passing urine.",
          },
          {
            label: "Colocynthis",
            text: "Helpful in cramp-like colicky pain that eases with gentle pressure or bending forward.",
          },
        ],
      },
      {
        heading: "Holistic Management & Lifestyle Adjustments",
        bullets: [
          {
            label: "Stay Well Hydrated",
            text: "Drink adequate water consistently through the day—especially in warm weather—to help flush smaller crystals and reduce new stone formation.",
          },
          {
            label: "Dietary Mindfulness",
            text: "Moderate high-oxalate foods (such as excessive spinach or nuts), limit excess salt and heavy animal protein, and include fresh fruits and vegetables.",
          },
          {
            label: "Regular Movement",
            text: "Consistent physical activity supports metabolic balance and healthy weight management.",
          },
        ],
      },
      {
        heading: "Benefits of Personalized Care at Ridhi Sidhi Homeo Clinic",
        paragraphs: [
          "Homeopathic treatment for kidney stones is tailored to each patient following a thorough case evaluation. At Ridhi Sidhi Homeo Clinic in Mahesh Nagar, Jaipur, Dr. Abhishek Kaushik reviews your symptoms, ultrasound reports, and medical history to address both acute discomfort and underlying stone-forming tendencies with gentle, individualized care.",
        ],
      },
    ],
    disclaimer:
      "Educational content is for awareness only and does not replace emergency medical care. Seek immediate medical attention if you experience high fever, chills, severe uncontrolled pain, or inability to pass urine.",
  },
  {
    slug: "aaiye-aapke-liver-ke-baare-mein-baat-karein",
    category: "Liver & Digestive",
    readTime: "4 min read",
    publishedLabel: "Hindi Health Guide",
    title:
      "आइए आपके लीवर के बारे में बात करें: आपके पेट के अंदर का अद्भुत सहायक",
    description:
      "जानिए आपका लीवर हर दिन ऊर्जा बनाने, शरीर को डिटॉक्स करने, प्रोटीन निर्माण और पाचन में कैसे मदद करता है—और इसे स्वस्थ रखने के आसान तरीके।",
    image: "/images/services/liver-disease.jpg",
    alt: "लीवर स्वास्थ्य और प्राकृतिक देखभाल के लिए होम्योपैथिक मार्गदर्शन",
    author: "Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.)",
    sections: [
      {
        paragraphs: [
          "क्या आपने कभी आपके पेट में छुपे उस महत्वपूर्ण अंग के बारे में सोचा है जो हर दिन बिना रुके आपके लिए बड़े-बड़े काम कर रहा है? यह आपका लीवर (जिगर) है! आइए सरल शब्दों में समझते हैं कि यह अद्भुत अंग आपके शरीर के लिए क्या करता है।",
        ],
      },
      {
        heading: "आपके लीवर के प्रमुख कार्य",
        bullets: [
          {
            label: "ऊर्जा का स्रोत (Energy Boss)",
            text: "लीवर आपके द्वारा खाए जाने वाले भोजन को उपयोगी ऊर्जा में बदलने में मदद करता है, जिससे शरीर को रोज़मर्रा के काम, पढ़ाई और सक्रिय जीवन की शक्ति मिलती है।",
          },
          {
            label: "शरीर की सफ़ाई (Natural Detox Crew)",
            text: "आपका जिगर शरीर के लिए एक प्राकृतिक फ़िल्टर की तरह काम करता है—यह अनावश्यक विषाक्त पदार्थों और दवाओं के अवशेषों को साफ़ कर शरीर को अंदर से स्वस्थ रखता है।",
          },
          {
            label: "प्रोटीन निर्माण (Protein Builder)",
            text: "यह ऐसे ज़रूरी प्रोटीन बनाता है जो चोट लगने पर रक्त के थक्के जमने में मदद करते हैं और शरीर की मरम्मत में सहायक होते हैं।",
          },
          {
            label: "पाचन सहायक (Bile Production)",
            text: "लीवर पित्त (Bile) बनाता है, जो भोजन में मौजूद वसा (Fats) को पचाने और पोषक तत्वों को अवशोषित करने में महत्वपूर्ण भूमिका निभाता है।",
          },
        ],
      },
      {
        heading: "अपने लीवर को स्वस्थ और खुश कैसे रखें?",
        bullets: [
          {
            label: "रंग-बिरंगे फल और सब्ज़ियाँ खाएँ",
            text: "अपनी थाली में ताज़ी सब्ज़ियाँ और मौसमी फल शामिल करें—ये आवश्यक विटामिन, फाइबर और एंटीऑक्सीडेंट प्रदान करते हैं।",
          },
          {
            label: "पर्याप्त पानी पिएँ",
            text: "हर दिन उचित मात्रा में पानी पीने से शरीर हाइड्रेटेड रहता है और लीवर को विषाक्त तत्व बाहर निकालने में सहायता मिलती है।",
          },
          {
            label: "नियमित सक्रिय रहें",
            text: "टहलना, हल्का व्यायाम या योग करना लीवर के मेटाबॉलिज्म को बेहतर रखता है और फैटी लीवर के जोखिम को कम करता है।",
          },
          {
            label: "अधिक चीनी और प्रोसेस्ड चीज़ों से बचें",
            text: "बहुत अधिक मीठा, कोल्ड ड्रिंक्स या बिना डॉक्टर की सलाह के ली गई दवाएँ लीवर पर अतिरिक्त दबाव डाल सकती हैं।",
          },
        ],
      },
      {
        heading: "निष्कर्ष",
        paragraphs: [
          "संतुलित भोजन, पर्याप्त पानी और सक्रिय दिनचर्या अपनाकर आप अपने लीवर को लंबे समय तक स्वस्थ और मज़बूत रख सकते हैं। यदि आपको फैटी लीवर, पाचन समस्या या LFT रिपोर्ट से जुड़ा कोई परामर्श चाहिए, तो आप रिद्धि सिद्धि होमियो क्लिनिक में संपर्क कर सकते हैं।",
        ],
      },
    ],
    disclaimer:
      "यह लेख सामान्य स्वास्थ्य जागरूकता के लिए है। किसी भी स्वास्थ्य समस्या या रिपोर्ट के मूल्यांकन के लिए योग्य चिकित्सक से परामर्श अवश्य लें।",
  },
  {
    slug: "natural-solutions-removing-heart-blockage-with-homeopathy",
    category: "Heart & Lifestyle",
    readTime: "5 min read",
    publishedLabel: "Cardiovascular Guide",
    title: "Natural Solutions: Removing Heart Blockage with Homeopathy",
    description:
      "Explore how homeopathy and sustainable lifestyle practices offer supportive, holistic care for cardiovascular circulation and heart health alongside standard medical supervision.",
    image: "/images/services/cad-heart.jpg",
    alt: "Heart and coronary wellness support with homeopathy",
    author: "Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.)",
    sections: [
      {
        paragraphs: [
          "Heart blockages, resulting from plaque buildup in the arteries, pose a significant risk to cardiovascular health. While conventional treatments such as surgery and medications are widely used and essential when indicated, many individuals also look for natural and holistic support—including homeopathy—to strengthen everyday heart health.",
        ],
      },
      {
        heading: "Understanding Heart Blockages",
        paragraphs: [
          "Before considering homeopathic support, it is essential to understand the underlying causes and warning signs of coronary blockages. Plaque accumulation in the arteries restricts blood flow to the heart muscle, which may lead to chest discomfort, shortness of breath, and fatigue. Standard medical treatments focus on stabilizing risk and preventing complications such as heart attack and stroke—which must never be ignored.",
        ],
      },
      {
        heading: "Homeopathy and Cardiovascular Support",
        paragraphs: [
          "Homeopathy approaches health through individualized constitutional assessment—evaluating physical symptoms, stress load, metabolic profile, and circulation together. In supportive cardiovascular care, a qualified homeopath considers remedies tailored to the patient’s overall picture:",
        ],
        bullets: [
          {
            label: "Crataegus Oxyacantha (Hawthorn)",
            text: "Widely recognized in homeopathy for supporting coronary circulation, cardiac muscle tone, and lipid-conscious wellness.",
          },
          {
            label: "Digitalis Purpurea",
            text: "Evaluated by practitioners in specific cases of irregular rhythm or weak cardiac stamina under strict clinical supervision.",
          },
          {
            label: "Adonis Vernalis",
            text: "Considered in individualized cases involving cardiac fatigue and circulatory sluggishness.",
          },
          {
            label: "Cactus Grandiflorus",
            text: "Historically referenced for chest tightness or constrictive sensations around the heart region.",
          },
        ],
      },
      {
        heading: "Integrating Homeopathy with Heart-Healthy Lifestyle Habits",
        paragraphs: [
          "Homeopathic support works best when paired with consistent, heart-friendly daily habits: balanced nutrition low in trans fats and excess sodium, doctor-approved physical activity, stress reduction, restorative sleep, and completely avoiding tobacco.",
        ],
      },
      {
        heading: "Consult a Qualified Practitioner",
        paragraphs: [
          "Every cardiovascular case requires careful review of ECG, lipid profile, blood pressure logs, and current prescriptions. Schedule a personalized consultation at Ridhi Sidhi Homeo Clinic in Mahesh Nagar, Jaipur (in-clinic or online) to discuss complementary care safely.",
        ],
      },
    ],
    disclaimer:
      "The sole purpose of this article is educational awareness. It is not recommended as a standalone replacement for emergency or standard cardiac treatment. Always consult a qualified physician for medical care.",
  },
]

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug)
}
