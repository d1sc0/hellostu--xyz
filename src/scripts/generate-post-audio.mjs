import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import matter from 'gray-matter';
import { GoogleGenAI } from '@google/genai';

const execFileAsync = promisify(execFile);

try {
  process.loadEnvFile();
} catch {
  // Fall back to system environment variables if .env is absent
}

const apiKey = process.env.GEMINI_API_KEY?.replace(/^["']|["']$/g, '');
if (!apiKey) {
  console.error('Error: GEMINI_API_KEY environment variable is missing.');
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: { apiVersion: 'v1beta' },
});

const POST_PATH =
  process.argv[2] ||
  'src/content/posts/artificial-voices-fun-useful-terrifying.mdx';

const VOICES = [
  {
    id: 'hellosteve',
    voice: 'voice_gn274vw1hwuv',
    style:
      'Natural, conversational reading with distinct, unhurried pauses before and after titles and section headings',
  },
  {
    id: 'hellosarah',
    voice: 'voice_l4jdgk3b1y0g',
    style:
      'Natural, conversational reading with distinct, unhurried pauses before and after titles and section headings',
  },
  {
    id: 'hellosimon',
    voice: 'voice_xsk3xgpfg4l2',
    style:
      'Natural, conversational reading with distinct, unhurried pauses before and after titles and section headings',
  },
];

function extractSpokenText(rawMdx) {
  const { data, content } = matter(rawMdx);

  // Stop before the further-reading link list so we don't read URLs aloud
  const beforeLinks = content.split(/####\s+Some interesting reads/i)[0];

  const cleaned = beforeLinks
    // Remove MDX import/export lines and JSX components
    .replace(/^import\s+.*$/gm, '')
    .replace(/<[A-Z][A-Za-z0-9]*[\s\S]*?\/>/g, '')
    // Convert markdown links [label](url) -> label
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Add longer natural pauses before and after section headings
    .replace(
      /^#{1,6}\s+(.+)$/gm,
      '<short pause> <short pause>\n$1.\n<short pause> <short pause>',
    )
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/[*_`]/g, '')
    // Replace spaced hyphens with natural pauses
    .replace(/\s+-\s+/g, ', ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return `${data.title}.\n<short pause> <short pause>\n\n${cleaned}`;
}

async function generateVoiceMp3({ slug, text, voiceConfig, outDir }) {
  console.log(`Generating ${voiceConfig.id} (${voiceConfig.voice})...`);

  const interaction = await ai.interactions.create({
    model: 'gemini-3.8-flash-tts',
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: voiceConfig.style,
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice: voiceConfig.voice }],
    },
  });

  const audioBase64 = interaction.output_audio?.data;
  if (!audioBase64) {
    throw new Error(`No audio returned for voice ${voiceConfig.voice}`);
  }

  const wavPath = path.join(outDir, `${voiceConfig.id}.wav`);
  const mp3Path = path.join(outDir, `${voiceConfig.id}.mp3`);

  await fs.writeFile(wavPath, Buffer.from(audioBase64, 'base64'));
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    wavPath,
    '-codec:a',
    'libmp3lame',
    '-b:a',
    '96k',
    mp3Path,
  ]);
  await fs.unlink(wavPath);

  const stat = await fs.stat(mp3Path);
  console.log(
    `  -> Saved ${path.relative(process.cwd(), mp3Path)} (${Math.round(stat.size / 1024)} KB)`,
  );
  return slug;
}

async function main() {
  const fullPath = path.resolve(POST_PATH);
  const raw = await fs.readFile(fullPath, 'utf8');
  const { data } = matter(raw);
  const slug = data.slug || path.basename(fullPath, path.extname(fullPath));
  const spokenText = extractSpokenText(raw);

  const outDir = path.resolve('public/audio', slug);
  await fs.mkdir(outDir, { recursive: true });

  for (const voiceConfig of VOICES) {
    await generateVoiceMp3({ slug, text: spokenText, voiceConfig, outDir });
  }

  console.log('Done.');
}

main().catch((err) => {
  console.error('Failed to generate post audio:', err);
  process.exit(1);
});
