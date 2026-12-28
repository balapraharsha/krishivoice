function caseField(language,label,value){
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 return `<p><small lang="${escape(language)}">${escape(label)}</small><br>${value?'<span data-original>'+escape(value)+'</span>':'<span data-label>Unknown</span>'}</p>`
}
