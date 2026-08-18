from openai import OpenAI
from app.config import settings

client = OpenAI(api_key=settings.OPENAI_API_KEY)

response = client.responses.create(
    model="gpt-5",
    input="Reply with exactly: OpenAI is working."
)

print(response.output_text)