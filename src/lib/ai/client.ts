export async function generateText(prompt: string): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';

  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY не установлен в .env.local');
  }

  const response = await fetch(\\/v1/chat/completions\, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': \Bearer \\,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(\DeepSeek API Error: \ \Не удается найти путь "C:\Users\User\nornickel-vibe\nul", так как он не существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\(app)\profile уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\(app)\simulator уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\(app)\chat уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\(app)\dashboard уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\(app) уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\public\images уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\supabase\migrations уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\hooks уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\types уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\lib\telegram уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\lib\ai уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\lib\supabase уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\components\admin уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\components\simulator уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\components\chat уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\components\dashboard уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\components\landing уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\api\funnel уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\api\analytics уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\api\voice\transcribe уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\api\simulator\evaluate уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\api\simulator\generate уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\api\chat уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\api\auth\telegram уже существует. Элемент с указанным именем C:\Users\User\nornickel-vibe\src\app\admin уже существует. Имя "app" не распознано как имя командлета, функции, файла сценария или выполняемой программы. Проверьте правильность написания имени, а также наличие и правильность пути, после чего повторите попытку. Имя "app" не распознано как имя командлета, функции, файла сценария или выполняемой программы. Проверьте правильность написания имени, а также наличие и правильность пути, после чего повторите попытку. Имя "app" не распознано как имя командлета, функции, файла сценария или выполняемой программы. Проверьте правильность написания имени, а также наличие и правильность пути, после чего повторите попытку. Имя "app" не распознано как имя командлета, функции, файла сценария или выполняемой программы. Проверьте правильность написания имени, а также наличие и правильность пути, после чего повторите попытку.\);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}
