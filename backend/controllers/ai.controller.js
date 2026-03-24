import * as ai from '../services/ai.service.js';

/* export const getResult = async (req,res) => {
    try{
        const {prompt} = req.query;
        const result = await ai.generateResult(prompt);
        res.send({result});
    }catch(err){
        res.status(500).send({error:err.message});
    }
}
    */
export const getResult = async (req, res) => {
  try {
    const { prompt } = req.query;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const result = await ai.generateResult(prompt);

    res.json({ result });

  } catch (err) {
    console.error("AI ERROR 👉", err);
    res.status(500).json({ error: err.message });
  }
};
