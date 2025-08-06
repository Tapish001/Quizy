const { OpenAIApi } = require("openai");

(async () => {
  const openai = new OpenAIApi({
    apiKey:
      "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",
  });

  const completion = await openai.createCompletion({
    model: "gpt-4o-mini",
    prompt: "Why do you exists",
    max_tokens: 2000,
    temperature: 0.7,
  });

  completion
    .then((result) => console.log(result.choices[0].message))
    .catch((e) => console.log(e.message));
})();
