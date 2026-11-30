if(
  energyLevel < 1 ||
  energyLevel > 10
){
   return res.status(400)
   .json({error:"Energy must be 1-10"});
}