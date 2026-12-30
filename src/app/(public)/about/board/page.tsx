import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BoardTrusteeCard,
  type BoardMember,
} from '@/components/public/BoardTrusteeCard';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const metadata: Metadata = {
  title: 'Board of Trustees — Film Association of Bhutan (FAB)',
  description:
    'Meet the elected Board of Trustees of the Film Association of Bhutan (FAB), led by President Tobgyel and Vice President Tandin Bidha alongside Nidup Dorji, Karma (Jerry), Kinzang Dema, Sonam Yangzom, Tashi Dendup, Tandin Dorji, and Rigzang Rinzang.',
};

const PRESIDENT: BoardMember = {
  id: 'president-tobgyel',
  name: 'Tobgyel',
  role: 'President',
  photoUrl: '/board-mila-tobgay.jpg',
  isFeatured: true,
  facebookUrl: 'https://facebook.com',
  tiktokUrl: 'https://tiktok.com',
  email: 'milatobgyel@gmail.com',
  bio: 'Tobgyel is a veteran Bhutanese actor, media entrepreneur, and the President of the Film Association of Bhutan (FAB). With a distinguished career spanning over two decades and more than a dozen feature films—including Dangphu, Sem Gi Damtsi, and Udumvara—he is a prominent figure in Bhutanese cinema and television. Beyond his work on screen, he is a dedicated advocate for creative talent development, having spearheaded nationwide initiatives like the National Talent Hunt through Mila Communications and served as a mentor and judge on major television platforms. Re-elected to lead FAB in October 2026, he focuses on strengthening industry standards, supporting creative professionals, and advancing the sustainable growth of Bhutanese cinema.',
};

const TRUSTEES: BoardMember[] = [
  // Actors Category (2)
  {
    id: 'tandin-bidha',
    name: 'Tandin Bidha',
    role: 'Vice President • Actors Category',
    categoryBadge: 'Vice President • Actors Category',
    photoUrl: '/board-tandin-bidha.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: 'tandinbidha.gawa@gmail.com',
    bio: 'Tandin Bidha serves as the Vice President and Board Trustee (Actors Category) of the Film Association of Bhutan (FAB). One of Bhutan’s most celebrated film actresses, producers, and television hosts, she has starred in over 40 Bhutanese films—including Chi Sem Chi Lu, Boom Batha Chenmi Renzi, Ruebi, and I, the Song—earning multiple National Film Awards for Best Actress. Beyond acting, she directed her debut feature A Glimmer of Hope, co-hosted The Voice of Bhutan, and actively promotes youth literacy and Bhutanese cultural heritage.',
  },
  {
    id: 'nidup-dorji',
    name: 'Nidup Dorji',
    role: 'Board Trustee — Actors Category',
    categoryBadge: 'Actors Category',
    photoUrl: '/board-nidup-dorji.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: '',
    bio: 'Nidup Dorji—affectionately known as "Aue Nidup Dorji"—is a veteran Bhutanese actor, singer, songwriter, filmmaker, and reality-TV pioneer serving as a Board Trustee (Actors Category) for the Film Association of Bhutan (FAB). Having debuted in Bhutan’s first commercial feature film Jigdrel (1997) and appeared in over 25 films including Dangphu, Euchung Lhamo, Boom Batha Chenmi Renzi, and Dhew Sanja, he is a multi-time National Film Award winner for Best Actor and Best Art Director. Beyond cinema, he is celebrated for timeless musical classics like "La Thosa" and for pioneering commercial reality singing competitions in Bhutan through Bhutan Star and Bhutan Idol.',
  },

  // Production Category (2)
  {
    id: 'karma-jerry',
    name: 'Karma (Jerry)',
    role: 'Board Trustee — Production Category',
    categoryBadge: 'Production Category',
    photoUrl: '/board-karma-jerry.jpg',
    facebookUrl: 'https://www.facebook.com/profile.php?id=100064690688887',
    instagramUrl: 'https://www.instagram.com/karma_jerry',
    youtubeUrl: 'https://www.youtube.com/@karmajerrry',
    email: 'Karmajerry321@gmail.com',
    bio: 'Karma Jerry is an established Bhutanese filmmaker with over 18 years of experience in the Bhutanese film industry. Since beginning his career in 2008, he has worked across directing, choreography, editing and film production, contributing to numerous Bhutanese cinematic productions. He is the founder of Karma Jerry Cinema (KJC), established in 2015, and has directed 29 films, choreographed over 80 films, edited 26 films and produced six films. His creative contributions have earned him multiple industry accolades, including two Best Director Awards, nine Best Choreographer Awards and two Best Film Editor Awards. His film Dobchu was awarded Best Film of the Year at the Bhutan National Film Awards 2026. He received professional training in Film Directing from the National Film School of Denmark and has participated in several KOICA capacity-building programmes for the Bhutanese film industry. A member of the Film Association of Bhutan since 2008, Karma Jerry remains committed to advancing Bhutanese cinema through creative storytelling, quality filmmaking and professional collaboration.',
  },
  {
    id: 'kinzang-dema',
    name: 'Kinzang Dema',
    role: 'Board Trustee — Production Category',
    categoryBadge: 'Production Category',
    photoUrl: '/board-kinzang-dema.jpg',
    youtubeUrl: 'www.youtube.com/@jamyangpicturesentertainme1435',
    websiteUrl: 'https://kaldenhimalayantravels.com',
    email: 'demakinzang.kd@gmail.com',
    bio: 'Kinzang Dema is a Bhutanese filmmaker, director, producer, screenwriter and actor whose involvement in the Bhutanese film industry dates back to 2008. Beginning her career as a supporting actor in Seday, she has expanded her creative work across acting, screenwriting, directing and film production. She is the founder of Jamyang Pictures Entertainment, established in 2018, through which she develops and produces feature films and digital content. Her selected works include Burusuru – The Whisper, Jangkho Once Again, Gazoom: The Fake Smile and the YouTube drama series Zuukee – A Sister’s Love. In addition to filmmaking, she founded Kalden Himalayan Travels, bringing together her entrepreneurial and management experience. She has received professional training in scriptwriting, film direction and production through KOICA capacity-building programmes. A member of the Board of Trustees of the Film Association of Bhutan, Kinzang Dema remains committed to developing Bhutanese stories and contributing to the growth of the country’s film industry. (Studio Email: jpentertainments123@gmail.com)',
  },

  // Independent Category (2)
  {
    id: 'sonam-yangzom',
    name: 'Sonam Yangzom',
    role: 'Board Trustee — Independent Category',
    categoryBadge: 'Independent Category',
    photoUrl: '/board-sonam-yangzom.jpg',
    youtubeUrl: 'https://www.youtube.com/@Dis coveryHimalayas',
    email: 'discoveryhimalayas2@gmail.com',
    bio: 'Sonam Yangzom is an award-winning Bhutanese filmmaker, producer and journalist with over 15 years of experience documenting Bhutan’s culture, environment and social issues. As the founder and Lead Director/Producer of Discovery Himalayas, established in 2010, she has directed, written and produced more than 40 documentaries, feature films, television series and institutional productions. Her notable works include Butterfly Bhutan, produced for NHK Japan, The Curse, Lyonpo and When We Chat. Her filmmaking has also contributed to environmental conservation, cultural preservation, public health awareness and community development through collaborations with international organisations, government institutions and development agencies. Her work has received international recognition, including the Production Grant from Tokyo Docs for Butterfly Bhutan, the Mountain Film Award at ICIMOD/KIMFF 2025, and Best Documentary awards for The Curse and Lyonpo. Her films have also featured in international film festivals across Asia and beyond. With a strong commitment to preserving Bhutanese heritage and amplifying community voices, Sonam continues to contribute to the development of Bhutanese documentary filmmaking and its international presence.',
  },

  {
    id: 'tashi-dendup',
    name: 'Tashi Dendup',
    role: 'Board Trustee — Independent Category',
    categoryBadge: 'Independent Category',
    photoUrl: '/board-tashi-dendup.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: '',
    bio: 'Tashi Dendup is a Bhutanese development professional, researcher, and organizational governance leader serving as a Board Trustee (Independent Category) for the Film Association of Bhutan (FAB). An alumnus of Royal Thimphu College, he brings extensive experience in institutional governance, program implementation, and social accountability from his leadership roles with the Bhutan Transparency Initiative, the Institute of Information Technology and Management, and TD Research.',
  },

  // Technical Category (2)
  {
    id: 'tandin-dorji',
    name: 'Tandin Dorji',
    role: 'Board Trustee — Technical Category',
    categoryBadge: 'Technical Category',
    photoUrl: '/board-tandin-dorji.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: '',
    bio: 'Tandin Dorji is a seasoned Bhutanese music director, composer, film score producer, and sound professional serving as a Board Trustee (Technical Category) for the Film Association of Bhutan (FAB). With over two decades of industry experience, he founded Zhidhey Music in 2003 and has composed and produced scores for numerous Bhutanese films and major state events.',
  },
  {
    id: 'rigzang-rinzang',
    name: 'Rigzang Rinzang',
    role: 'Board Trustee — Technical Category',
    categoryBadge: 'Technical Category',
    photoUrl: '/board-rigzang-rinzang.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: '',
    bio: 'Rigzang Rinzang (also known professionally as Rigzang) is a veteran Bhutanese film director, producer, editor, cinematographer, and actor serving as a Board Trustee (Technical Category) for the Film Association of Bhutan (FAB). Active in Bhutan’s film industry since 2001 and an alumnus of the Asian Academy of Film and Television, he has worked on more than 40 feature films and over 175 television and OTT episodes—including Yeethro Lhamo, Hingsel, Thimphu Taxi, and Jitshun Dolma—bringing deep expertise in visual storytelling and post-production to the Board.',
  },
];
export default function BoardOfTrusteesPage() {
  const boardJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Film Association of Bhutan',
    member: [PRESIDENT, ...TRUSTEES].map((person) => ({
      '@type': 'Person',
      name: person.name,
      jobTitle: person.role,
      description: person.bio,
      ...(person.email ? { email: person.email } : {}),
      sameAs: [
        person.facebookUrl,
        person.instagramUrl,
        person.youtubeUrl,
        person.tiktokUrl,
        person.websiteUrl,
      ].filter(
        (url): url is string =>
          Boolean(url) &&
          url !== 'https://facebook.com' &&
          url !== 'https://tiktok.com'
      ),
    })),
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(boardJsonLd) }}
      />

      <div className="border-b border-zinc-200 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-semibold text-zinc-500"
          >
            <Link href="/" className="hover:text-[#2C1A12]">
              Home
            </Link>
            <span>/</span>
            <Link href="/about" className="hover:text-[#2C1A12]">
              About
            </Link>
            <span>/</span>
            <span className="font-bold uppercase tracking-wider text-[#B45309]">
              Board of Trustees
            </span>
          </nav>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href="/about"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              About the Association
            </Link>
            <span className="text-zinc-300">|</span>
            <Link
              href="/about/management"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Management &amp; Secretariat
            </Link>
          </div>
        </div>

        <span className="mt-3 inline-block text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Governance &amp; Stewardship &bull; Elected October 2026
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Board of Trustees
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-600 sm:text-base">
          Elected by the film fraternity to guide institutional governance, industry policy, and creative welfare across the Technical, Actors, Production, and Independent categories.
        </p>
      </div>


      <ScrollReveal>
        <section aria-label="President of the Film Association of Bhutan" className="mt-8">
          <BoardTrusteeCard member={PRESIDENT} />
        </section>
      </ScrollReveal>

            {/* Compact Guild Anchor Strip */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#FAF7F2] px-4 py-3 text-xs">
        <span className="font-bold uppercase tracking-wider text-[#2C1A12]">
          Elected Guild Representatives (8 Trustees)
        </span>
        <div className="flex flex-wrap items-center gap-3 font-semibold text-zinc-600">
          <a href="#actors" className="transition hover:text-[#B45309]">
            Actors (2)
          </a>
          <span className="text-zinc-300">&bull;</span>
          <a href="#production" className="transition hover:text-[#B45309]">
            Production (2)
          </a>
          <span className="text-zinc-300">&bull;</span>
          <a href="#independent" className="transition hover:text-[#B45309]">
            Independent (2)
          </a>
          <span className="text-zinc-300">&bull;</span>
          <a href="#technical" className="transition hover:text-[#B45309]">
            Technical (2)
          </a>
        </div>
      </div>

      {/* Grouped Guild Sections */}
      <div className="mt-8 space-y-10">
        {[
          {
            id: 'actors',
            label: 'Actors Category',
            accent: 'bg-[#B45309]',
            members: TRUSTEES.slice(0, 2),
          },
          {
            id: 'production',
            label: 'Production Category',
            accent: 'bg-[#991B1B]',
            members: TRUSTEES.slice(2, 4),
          },
          {
            id: 'independent',
            label: 'Independent Category',
            accent: 'bg-[#1E40AF]',
            members: TRUSTEES.slice(4, 6),
          },
          {
            id: 'technical',
            label: 'Technical Category',
            accent: 'bg-[#065F46]',
            members: TRUSTEES.slice(6, 8),
          },
        ].map((guild) => (
          <section
            key={guild.id}
            id={guild.id}
            aria-labelledby={`${guild.id}-heading`}
            className="scroll-mt-24"
          >
            <div className="flex items-center gap-2.5 border-b border-zinc-200 pb-2.5">
              <span className={`h-3 w-1.5 rounded-full ${guild.accent}`} />
              <h2
                id={`${guild.id}-heading`}
                className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-2xl"
              >
                {guild.label}
              </h2>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {guild.members.map((trustee, idx) => (
                <ScrollReveal key={trustee.id} delayMs={idx * 60}>
                  <BoardTrusteeCard member={trustee} />
                </ScrollReveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
