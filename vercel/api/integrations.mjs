import products from '../catalog.json' with {type:'json'}
export default function directory(req,res){
 res.setHeader('Cache-Control','public, max-age=120')
 if(req.method!=='GET'){
  res.setHeader('Allow','GET')
  return res.status(405).json({error:'Read only'})
 }
 const id=req.query.product
 const result=id===undefined?products:products.find(item=>item.id===id)
 return result?res.status(200).json(result):res.status(404).json({error:'Unknown product'})
}
