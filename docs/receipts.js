// Reported observations only. Localized wording awaits native review.
globalThis.KVReceipt = function receipt(row,fallback){
 const {crop,symptoms,part,uncertain}=row.facts||{}
 const {source,lang}=row
 if((row.finding && !['verified','verify'].includes(row.finding))||!crop||!symptoms||uncertain||row.mixed||row.reportedCause||
    Object.values(row.riskSignals||{}).some(Boolean)||
    [...(row.flags||[]),...(row.reviewFlags||[])].some(x=>/instructions|conflict|contradict|multiple crops|uncertain|negat|model review/i.test(x))||
    typeof source!=='string'||!source.includes(crop)||!source.includes(symptoms))return fallback
 const text=source.trim().replace(/[.।]$/u,'').trim()
 if(!/^[\p{L}\p{M} ]+$/u.test(text)||!text.includes(crop)||!text.includes(symptoms))return fallback
 let description=symptoms
 if(part&&!description.includes(part)){
  description=part+' '+symptoms
  if(!text.includes(description))return fallback
 }
 // Require complete coverage apart from grammatical links or the bounded English frame.
 const joins=[' ','',' की ',' के ',' का ',' ਦੇ ']
 const framed=lang==='en-IN'&&/^(Yesterday )?I (saw|noticed) SIGN on CROP( in the (northern|southern|eastern|western) field)?$/i.test(text.replace(description,'SIGN').replace(crop,'CROP'))
 if(!framed&&!joins.some(join=>text===crop+join+description))return fallback
 const label={en:'Reported',te:'నివేదించిన వివరాలు',hi:'रिपोर्ट में दर्ज',ta:'பதிவான தகவல்',kn:'ವರದಿಯ ವಿವರ',ml:'റിപ്പോർട്ടിൽ',mr:'अहवालात नोंद',bn:'প্রতিবেদনে',gu:'અહેવાલમાં',pa:'ਰਿਪੋਰਟ ਵਿੱਚ',od:'ରିପୋର୍ଟରେ'}[lang.slice(0,2)]
 const message=label+': '+crop+' — '+description+'.'
 return label&&message.length<=120?message:fallback
}
