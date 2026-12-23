"use client"
import React from "react";

import { Button } from '@/components/ui/button'
import HistoryButton from "@/components/History/HistoryButton";
import FavoriteButton from "@/components/common/FavoriteButton";
import WatchlistHeroButton from "@/components/common/WatchlistHeroButton";
import { Play, Star } from 'lucide-react'
import moment from 'moment'
import Image from 'next/image'
import Link from 'next/link'
import { MovieDetailsIF } from '@/Types/moviesDetails.type'

export default function HeroMovieDetails({response} : {response : MovieDetailsIF}) {

  return (
    <section className='relative block h-screen min-h-[660px] overflow-hidden py-24 sm:min-h-[780px] md:min-h-0 md:py-90'>
        <div key={response.id} className={`absolute inset-0 transition-opacity duration-700`}>
          <Image src={`https://image.tmdb.org/t/p/original${response.backdrop_path}`} fill quality={100} className='object-cover' alt={response.title} />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
          <div className="relative z-10 container mx-auto flex h-full items-center py-16 pt-24 md:py-0 md:pt-20">
            <div className="w-full max-w-3xl space-y-4 p-3 py-5 sm:space-y-6 md:w-[50%] md:max-w-none">
              <h3 className='w-fit rounded-md bg-red-700 p-1 px-3 text-xs font-semibold text-white sm:text-sm'>Popular</h3>
              <h1 className='break-words font-black text-3xl text-white sm:text-4xl lg:text-5xl'>{response.title}</h1>
              <div className='flex flex-wrap gap-2 items-center'>
                <span className='bg-red-700 text-white p-1 px-2 flex gap-2 items-center font-semibold w-fit rounded-md'><Star className='fill-white' size={17} />{response.vote_average == 0 ? 8.67 : response.vote_average}</span>
                <p className='text-sm text-white sm:text-base'><span>{moment(response.release_date).format('YYYY')}</span> . <span>{response.genres.map((genre , index)=> <React.Fragment key={genre.id}><span>{genre.name} {index < response.genres.length - 1 && ", "}</span></React.Fragment>)}</span></p>
              </div>
              <p className='font-semibold text-white font-mono'>{response.overview}</p>
              <div className='flex flex-wrap items-center gap-2 sm:gap-3'>
                <Link href={`/movies/${response.id}/watch`}><Button className='text-white p-5 rounded-md border border-red-700'><Play className='fill-white' /> Watch Now</Button></Link>
                <WatchlistHeroButton id={response.id} mediaType="movie" />
                <FavoriteButton id={response.id} mediaType="movie" />
                <HistoryButton  item={{    id: response.id,    media_type: "movie",    title: response.title,    poster_path: response.poster_path,    backdrop_path: response.backdrop_path,    overview: response.overview,    vote_average: response.vote_average,    release_date: response.release_date,    genres: response.genres?.map((genre) => genre.name) || [],  }}/>
              </div>
            </div>
          </div>
        </div>
    </section>
  )
}
