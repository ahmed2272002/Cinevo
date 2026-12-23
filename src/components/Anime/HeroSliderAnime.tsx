"use client"
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Play, Star } from 'lucide-react'
import moment from 'moment'
import Image from 'next/image'
import Link from 'next/link'
import { Result } from '@/Types/series.type'
import HistoryButton from '@/components/History/HistoryButton'
import FavoriteButton from '@/components/common/FavoriteButton'
import WatchlistHeroButton from '@/components/common/WatchlistHeroButton'

const TV_GENRES: Record<number, string> = {
  10759: "Action & Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  10762: "Kids",
  9648: "Mystery",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
  37: "Western",
};

export default function HeroSliderAnime({ heroSection }: { heroSection: Result[] }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!heroSection.length) return;
    const t = setInterval(() => setCurrent((p) => (p + 1) % heroSection.length), 6000)
    return () => clearInterval(t)
  }, [heroSection.length])

  if (!heroSection.length) return null;

  return (
    <section className='relative h-screen min-h-[640px] overflow-hidden sm:min-h-[760px] md:min-h-0'>
      {heroSection.map((series, i) => {
        const genres = series.genre_ids?.map((id) => TV_GENRES[id]).filter(Boolean).slice(0, 3).join(" • ");
        return (
        <div key={series.id} className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
          {series.backdrop_path ? (
            <Image src={`https://image.tmdb.org/t/p/original${series.backdrop_path}`} fill quality={100} priority={i === 0} className='object-cover' alt={series.name} />
          ) : (
            <div className='absolute inset-0 bg-zinc-900' />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
          <div className="relative z-10 container mx-auto flex h-full items-center py-16 pt-24 md:py-0 md:pt-20">
            <div className="w-full max-w-2xl space-y-4 p-3 py-5 sm:space-y-6 md:w-[50%] md:max-w-none">
              <h3 className='w-fit rounded-md bg-red-700 p-1 px-3 text-xs font-semibold text-white sm:text-sm'>Popular</h3>
              <h1 className='break-words font-black text-3xl text-white sm:text-4xl lg:text-5xl'>{series.name}</h1>
              <div className='flex flex-wrap gap-2 items-center'>
                <span className='bg-red-700 text-white p-1 px-2 flex gap-2 items-center font-semibold w-fit rounded-md'><Star className='fill-white' size={17} />{series.vote_average ? series.vote_average.toFixed(1) : "N/A"}</span>
                <p className='text-white'><span>{moment(series.first_air_date).format('YYYY')}</span> . <span>{genres}</span></p>
              </div>
              <p className='font-semibold text-white font-mono'>{series.overview?.split(" ").slice(0, 15).join(" ")}...</p>
              <div className='flex flex-wrap gap-2 sm:gap-3'>
                <Link href={`/anime/${series.id}?type=tv`}><Button className='text-white p-5 rounded-md border border-red-700'><Play className='fill-white' /> See More</Button></Link>
                <WatchlistHeroButton id={series.id} mediaType="tv" />
                <HistoryButton item={{
                  id: series.id,
                  media_type: "tv",
                  title: series.name,
                  poster_path: series.poster_path,
                  backdrop_path: series.backdrop_path,
                  overview: series.overview,
                  vote_average: series.vote_average,
                  release_date: series.first_air_date,
                  genres: series.genre_ids?.map((id) => TV_GENRES[id]).filter((genre): genre is string => Boolean(genre)) || [],
                  isAnime: true,
                }} />
                <FavoriteButton id={series.id} mediaType="tv" />
              </div>
            </div>
          </div>
        </div>
        )
      })}

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {heroSection.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`h-2.5 rounded-full transition-all ${i === current ? 'w-8 bg-red-700' : 'w-2.5 bg-white/50'}`} />
        ))}
      </div>
    </section>
  )
}
