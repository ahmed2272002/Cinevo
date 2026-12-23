"use client"
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { MoviesIf } from '@/Types/movies.type'
import { Play, Star } from 'lucide-react'
import moment from 'moment'
import Image from 'next/image'
import Link from 'next/link'
import { useSettings } from '@/contexts/SettingsContext'
import HistoryButton from '@/components/History/HistoryButton'
import FavoriteButton from '@/components/common/FavoriteButton'
import WatchlistHeroButton from '@/components/common/WatchlistHeroButton'

const MOVIE_GENRES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  53: "Thriller",
  10752: "War",
  37: "Western",
}

export default function HeroHome({ movies }: { movies: MoviesIf[] }) {
    const { settings } = useSettings()

    const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (movies.length === 0) return
    const t = setInterval(() => setCurrent((p) => (p + 1) % movies.length), 6000)
    return () => clearInterval(t)
  }, [movies.length])

    if (!settings.movies) return null

  return (
    <>
    <section className='relative h-screen min-h-[640px] overflow-hidden sm:min-h-[760px] md:min-h-0'>
      {movies.map((movie, i) => (
        <div key={movie.id} className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
          <Image src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`} fill quality={100} priority={i === 0} className='object-cover' alt={movie.title} />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
          <div className="relative z-10 container mx-auto flex h-full items-center py-16 pt-24 md:py-0 md:pt-20">
            <div className="w-full max-w-2xl space-y-4 p-3 py-5 sm:space-y-6 md:w-[50%] md:max-w-none">
              <h3 className='w-fit rounded-md bg-red-700 p-1 px-3 text-xs font-semibold text-white sm:text-sm'>Popular</h3>
              <h1 className='break-words font-black text-3xl text-white sm:text-4xl lg:text-5xl'>{movie.title}</h1>
              <div className='flex flex-wrap gap-2 items-center'>
                <span className='bg-red-700 text-white p-1 px-2 flex gap-2 items-center font-semibold w-fit rounded-md'><Star className='fill-white' size={17} />{movie.vote_average == 0 ? 8.67 : movie.vote_average}</span>
                <p className='text-sm text-white sm:text-base'><span>{moment(movie.release_date).format('YYYY')}</span> . <span>Action, Adventure, Drama</span></p>
              </div>
              <p className='font-semibold text-white font-mono'>{movie.overview.split(" ").slice(0, 15).join(" ")}...</p>
              <div className='flex flex-wrap gap-2 sm:gap-3'>
                <Link href={`/movies/${movie.id}`}><Button className='text-white p-5 rounded-md border border-red-700'><Play className='fill-white' /> See More</Button></Link>
                <WatchlistHeroButton id={movie.id} mediaType="movie" />
                <HistoryButton item={{
                  id: movie.id,
                  media_type: "movie",
                  title: movie.title,
                  poster_path: movie.poster_path,
                  backdrop_path: movie.backdrop_path,
                  overview: movie.overview,
                  vote_average: movie.vote_average,
                  release_date: movie.release_date,
                  genres: movie.genre_ids?.map((id) => MOVIE_GENRES[id]).filter((genre): genre is string => Boolean(genre)) || [],
                }} />
                <FavoriteButton id={movie.id} mediaType="movie" />
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* النقط */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {movies.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`h-2.5 rounded-full transition-all ${i === current ? 'w-8 bg-red-700' : 'w-2.5 bg-white/50'}`} />
        ))}
      </div>
    </section>
    </>
  )
}
