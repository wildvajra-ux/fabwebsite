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
    'Meet the elected Board of Trustees of the Film Association of Bhutan (FAB), led by President Tobgyel and Vice President Tandin Bidha alongside Karma (Jerry), Sonam Yangzom, Kinzang Dema, Tandin Dorji, and Tashi Dendup.',
};

const PRESIDENT: BoardMember = {
  id: 'president-tobgyel',
  name: 'Tobgyel',
  role: 'President',
  photoUrl: '/board-mila-tobgay.jpg',
  isFeatured: true,
  facebookUrl: 'https://www.facebook.com/mila.tobgay',
  tiktokUrl: 'https://tiktok.com',
  email: 'milatobgyel@gmail.com',
  bio: 'Tobgyel is a veteran Bhutanese actor, media entrepreneur, and the President of the Film Association of Bhutan (FAB). With a distinguished career spanning over two decades and more than a dozen feature films—including Dangphu, Sem Gi Damtsi, and Udumvara—he is a prominent figure in Bhutanese cinema and television. Beyond his work on screen, he is a dedicated advocate for creative talent development, having spearheaded nationwide initiatives like the National Talent Hunt through Mila Communications and served as a mentor and judge on major television platforms. Re-elected to lead FAB in October 2026, he focuses on strengthening industry standards, supporting creative professionals, and advancing the sustainable growth of Bhutanese cinema.',
};

const TRUSTEES: BoardMember[] = [
  {
    id: 'tandin-bidha',
    name: 'Tandin Bidha',
    role: 'Vice President • Actors Category',
    categoryBadge: 'Vice President • Actors Category',
    photoUrl: '/board-tandin-bidha.jpg',
    facebookUrl: 'https://www.facebook.com/tandin.bidha.564',
    tiktokUrl: 'https://tiktok.com',
    email: 'tandinbidha.gawa@gmail.com',
    bio: 'Tandin Bidha serves as the Vice President and Board Trustee (Actors Category) of the Film Association of Bhutan (FAB). One of Bhutan’s most celebrated film actresses, producers, and television hosts, she has starred in over 40 Bhutanese films—including Chi Sem Chi Lu, Boom Batha Chenmi Renzi, Ruebi, and I, the Song—earning multiple National Film Awards for Best Actress. Beyond acting, she directed her debut feature A Glimmer of Hope, co-hosted The Voice of Bhutan, and actively promotes youth literacy and Bhutanese cultural heritage.',
  },
  {
    id: 'karma-jerry',
    name: 'Karma (Jerry)',
    role: 'Board Trustee — Production Category',
    categoryBadge: 'Production Category',
    photoUrl: '/board-karma-jerry.jpg',
    facebookUrl: 'https://www.facebook.com/karma.jerry.3',
    tiktokUrl: 'https://tiktok.com',
    email: 'Karmajerry321@gmail.com',
    bio: 'Karma (Jerry) is an acclaimed, self-taught Bhutanese film director, producer, choreographer, and actor. Beginning his career in 2008 as a choreographer before making his directorial debut with the hit Nga Mr. Perfect, he has delivered numerous blockbuster films—including Choelo Dorji, Dhew Sanja, Dobchu, and MNG—and collaborated with FAB on socially driven cinema such as Genkhu. A multi-time National Film Award winner for Best Director, Best Choreographer, and Best Film, he is widely recognized for launching emerging young talent.',
  },
  {
    id: 'sonam-yangzom',
    name: 'Sonam Yangzom',
    role: 'Board Trustee — Independent Category',
    categoryBadge: 'Independent Category',
    photoUrl: '/board-sonam-yangzom.jpg',
    facebookUrl: 'https://www.facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: 'discoveryhimalayas2@gmail.com',
    bio: 'Sonam Yangzom is an award-winning Bhutanese filmmaker, director, and journalist. Fluent in Dzongkha, English, and several local dialects, she made her feature film directorial debut with When We Chat and has directed acclaimed documentaries and films including Butterfly Bhutan, The Curse, and Lyonpo. Her environmental documentary Butterfly Bhutan earned Best Short Documentary at Beskop Tshechu and the ICIMOD Mountain Film Award in Kathmandu.',
  },
  {
    id: 'kinzang-dema',
    name: 'Kinzang Dema',
    role: 'Board Trustee — Production Category',
    categoryBadge: 'Production Category',
    photoUrl: '/board-kinzang-dema.jpg',
    facebookUrl: 'https://www.facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: 'demakinzang.KD@gmail.com',
    bio: 'Kinzang Dema is an accomplished Bhutanese actress, film producer, and active member of the Film Association of Bhutan (FAB). She began her screen career making her debut as the leading actress in Jalam Ghi Ashi, before expanding her creative work behind the camera into film production—spearheading projects such as Dhunghey Parigam. Beyond her artistic contributions, Dema is also recognized for her civic dedication and frontline volunteer service.',
  },
  {
    id: 'tandin-dorji',
    name: 'Tandin Dorji',
    role: 'Board Trustee — Technical Category',
    categoryBadge: 'Technical Category',
    photoUrl: '/board-tandin-dorji.jpg',
    facebookUrl: 'https://www.facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: '',
    bio: 'Tandin Dorji is a seasoned Bhutanese music director, composer, film score producer, and sound professional serving as a Board Trustee (Technical Category) for the Film Association of Bhutan (FAB). With over two decades of industry experience, he founded Zhidhey Music in 2003 and has composed and produced scores for numerous Bhutanese films and major state events.',
  },
  {
    id: 'tashi-dendup',
    name: 'Tashi Dendup',
    role: 'Board Trustee — Independent Category',
    categoryBadge: 'Independent Category',
    photoUrl: '/board-tashi-dendup.jpg',
    facebookUrl: 'https://www.facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: '',
    bio: 'Tashi Dendup is a Bhutanese development professional, researcher, and organizational governance leader serving as a Board Trustee (Independent Category) for the Film Association of Bhutan (FAB). An alumnus of Royal Thimphu College, he brings extensive experience in institutional governance, program implementation, and social accountability from his leadership roles with the Bhutan Transparency Initiative, the Institute of Information Technology and Management, and TD Research.',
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
      sameAs: [person.facebookUrl, person.tiktokUrl].filter(
        (url): url is string =>
          Boolean(url) &&
          url !== 'https://www.facebook.com' &&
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

      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Governance &amp; Stewardship • Elected October 2026
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Board of Trustees
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-600 sm:text-base">
          Elected by the film fraternity to guide institutional governance, industry policy, and creative welfare across the Technical, Actors, Production, and Independent categories.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/about"
            className="rounded-lg bg-[#F3F4F7] px-4 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12] sm:text-sm"
          >
            About the Association
          </Link>
          <Link
            href="/about/board"
            className="rounded-lg bg-[#2C1A12] px-4 py-2 text-xs font-bold text-white sm:text-sm"
          >
            Board of Trustees
          </Link>
          <Link
            href="/about/management"
            className="rounded-lg bg-[#F3F4F7] px-4 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12] sm:text-sm"
          >
            Management &amp; Secretariat
          </Link>
        </div>
      </div>

      <ScrollReveal>
        <section aria-label="President of the Film Association of Bhutan" className="mt-8">
          <BoardTrusteeCard member={PRESIDENT} />
        </section>
      </ScrollReveal>

      <section aria-labelledby="trustees-grid-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="trustees-grid-heading"
            className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
          >
            Members of the Board of Trustees
          </h2>
          <span className="text-xs font-semibold text-zinc-500">
            Technical • Actors • Production • Independent Categories
          </span>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TRUSTEES.map((trustee, idx) => (
            <ScrollReveal key={trustee.id} delayMs={(idx % 3) * 60}>
              <BoardTrusteeCard member={trustee} />
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
}
