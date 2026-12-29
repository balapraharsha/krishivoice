// Pending native review. No arbitrary model output or free-form user text is spoken.
// Match a complete, simple observation. Never remove negation or truncate a quote.
const templates={
 'hi-IN':['फसल','लक्षण','रिपोर्ट दर्ज है। अगला कदम समीक्षा है। कारण की पुष्टि नहीं हुई।',/^(धान|कपास|गेहूं|मक्का|टमाटर)$/, /^(पत्तियाँ|पत्तियां|पत्ते) (पीली|पीले|सूखी|मुड़े)( हैं)?$/],
 'te-IN':['పంట','లక్షణం','నివేదిక నమోదైంది. తదుపరి దశ సమీక్ష. కారణం నిర్ధారణ కాలేదు.',/^(వరి|పత్తి|మొక్కజొన్న|టమాటా)$/, /^ఆకులు (పసుపుగా|పసుపు రంగులో|ఎండిపోయి|ముడుచుకొని)( ఉన్నాయి)?$/],
 'en-IN':['Crop','Sign','Report logged for review. Cause unconfirmed.',/^(rice|cotton|wheat|maize|tomato|millet)$/i,/^(?:leaves )?(?:turned |are )?(?:yellow|curled|dry|wilting|yellow spots|curled leaves)(?: yesterday)?$/i]
}
const samples={
 'ta-IN':['நெல்','இலைகள் மஞ்சள் நிறம்','பதிவு செய்யப்பட்டது. மதிப்பாய்வு நிலுவையில் உள்ளது.'],
 'kn-IN':['ಭತ್ತದ','ಎಲೆಗಳು ಹಳದಿ','ವರದಿ ದಾಖಲಾಗಿದೆ. ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ.'],
 'ml-IN':['നെല്ലിലെ','ഇലകൾ മഞ്ഞ നിറം','റിപ്പോർട്ട് ലഭിച്ചു. പരിശോധന ബാക്കിയാണ്.'],
 'mr-IN':['भाताची','पाने पिवळी आहेत','अहवाल नोंदवला आहे. तपासणी बाकी आहे.'],
 'bn-IN':['ধানের','পাতা হলুদ','রিপোর্ট নথিভুক্ত হয়েছে। পর্যালোচনা বাকি।'],
 'gu-IN':['ડાંગરનાં','પાન પીળાં છે','અહેવાલ નોંધાયો છે. સમીક્ષા બાકી છે.'],
 'pa-IN':['ਝੋਨੇ','ਦੇ ਪੱਤੇ ਪੀਲੇ ਹਨ','ਰਿਪੋਰਟ ਦਰਜ ਕੀਤੀ ਗਈ ਹੈ। ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ।'],
 'od-IN':['ଧାନ','ପତ୍ର ହଳଦିଆ','ରିପୋର୍ଟ ମିଳିଲା। ସମୀକ୍ଷା ବାକି ଅଛି।']
}
export function observationReceipt(row,fallback){
 const {crop,symptoms,uncertain}=row.facts||{}
 if(!crop||!symptoms||uncertain||row.mixed||row.reportedCause||
    !row.source.includes(crop)||!row.source.includes(symptoms))return fallback
 const source=row.source.trim().replace(/[.।]$/u,'').trim()
 const parts=templates[row.lang]
 let message
 if(parts){
  const [name,sign,status,validCrop,validSign]=parts
  // A separate leaf field must reconstruct the full quote without changing its wording.
  const description=row.lang==='te-IN'&&row.facts.part==='ఆకులు'&&!symptoms.startsWith('ఆకులు ')
   ?row.facts.part+' '+symptoms:symptoms
  if(!validCrop.test(crop)||!validSign.test(description))return fallback
  const joiners=row.lang==='hi-IN'?[' ',' की ',' के ']:[' ']
  const english=row.lang==='en-IN'&&new RegExp('^(?:Yesterday )?I (?:saw|noticed) '+symptoms+' on '+crop+'(?: in the (?:northern|southern|eastern|western) field)?$','i').test(source)
  if(!english&&!joiners.some(join=>source===crop+join+description))return fallback
  message=name+': '+crop+'. '+sign+': '+description+'. '+status
 }else{
  const sample=samples[row.lang]
  if(!sample)return fallback
  const crops=row.lang==='gu-IN'?[sample[0],'ડાંગરના']:[sample[0]]
  const spaces=row.lang==='od-IN'?['',' ']:[' ']
  const signs=row.lang==='gu-IN'?[sample[1],'પાન પીળા છે']:[sample[1]]
  if(!signs.some(sign=>sign.endsWith(symptoms)&&crops.some(c=>c.startsWith(crop)&&spaces.some(s=>source===c+s+sign))))return fallback
  message=source+'. '+sample[2]
 }
 return message.length<=120?message:fallback
}

