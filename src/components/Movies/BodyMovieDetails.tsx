"use client"
import { CastCrewIf, MovieDetailsIF, RecommendedIF, ResultTrailerIF, ReviewsIF, TrailerIF } from '@/Types/moviesDetails.type'
import moment from 'moment'
import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'
import { useSettings } from "@/contexts/SettingsContext"
import { getPreferredGenreIds, MOVIE_GENRES } from "@/lib/tmdbGenres"
import { getYouTubeEmbedUrl } from "@/lib/playbackSettings"

export default function BodyMovieDetails({response , response2 , response3 , response4 , response5} : {response : MovieDetailsIF , response2 : CastCrewIf , response3: TrailerIF , response4 : RecommendedIF , response5:ReviewsIF}) {
    const { settings } = useSettings()

    const casts = response2.cast
     const [loaded, setLoaded] = useState(false)
    const imageUrl = "https://image.tmdb.org/t/p/w200";
    const crews = response2.crew
    const Trailers : ResultTrailerIF[] = response3.results
    const videos = Trailers.filter(video => video.site === 'YouTube' && (video.type === 'Trailer' || video.type === 'Teaser')).slice(0, 2)
    
    const creator = crews.filter((p) => p.job === "Director").map((p) => p.name).join(", ");
    const writer = crews.filter((p) => p.job === "Screenplay" || p.job === "Story").map((p) => p.name).join(", ");
    const studio = response.production_companies[0]?.name;

    const recommended = response4.results
    const preferredGenreIds = getPreferredGenreIds(settings.preferredGenres, MOVIE_GENRES)
    const filteredRecommended = preferredGenreIds.length === 0
      ? recommended
      : recommended.filter((reco) =>
          reco.genre_ids.some((id) => preferredGenreIds.includes(id))
        )

    const reviews = response5.results
    
    // console.log(reviews)
    
    
  return (
    <>
    <section className=' bg-[#101014] py-8'>
        <div className="container mx-auto bg-[#101014] px-4">
            <h2 className='relative w-fit text-2xl font-bold text-white after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-[70%] after:bg-red-700 sm:text-3xl'>OverView</h2>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
                <div className="min-w-0">
                    <p className='mt-8 text-sm text-white sm:text-base'>{response.overview}</p>
                    <div>
                        <h3 className=' text-white text-3xl mt-7 mb-5'>Cast</h3>

                        <div className=' w-full p-2 overflow-x-auto flex gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                            {casts.map((cast)=><React.Fragment key={cast.cast_id}>
                            <div className='flex w-[80px] shrink-0 flex-col items-center justify-center sm:w-[calc(20%_-_10px)]'>
                                <div className='relative img-cast p-1 w-fit'>
                                    {cast.profile_path ? (
                                        <>
                                            {!loaded && <div className='absolute inset-0 rounded-full bg-zinc-800 animate-pulse' />}
                                            <Image src={`${imageUrl}${cast.profile_path}`} onLoad={() => setLoaded(true)} className={`rounded-full transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`} width={50} height={50} alt={cast.name} />
                                        </>
                                        ) : (
                                        <div className='w-[50px] h-[50px] rounded-full bg-red-700 flex justify-center items-center text-white font-bold text-xl'>
                                            {cast.name[0]}
                                        </div>
                                        )}
                                </div>
                                <div className='text-center mt-2'>
                                    <h4 className=' text-white font-semibold text-[13px]'>{cast.name}</h4>
                                    <h5 className=' text-white text-[11px]'>{cast.character}</h5>
                                </div>
                            </div>
                            </React.Fragment>)}
                        </div>
                    </div>

                    <div>
                        <h3 className=' text-white text-3xl mt-7 mb-5'>Crew</h3>

                        <div className=' w-full p-2 overflow-x-auto flex gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                            {crews.map((crew)=><React.Fragment key={crew.credit_id}>
                            <div className='flex w-[80px] shrink-0 flex-col items-center justify-center sm:w-[calc(20%_-_10px)]'>
                                <div className='relative img-crew p-1 w-fit'>
                                    {crew.profile_path ? (
                                        <>
                                            {!loaded && <div className='absolute inset-0 rounded-full bg-zinc-800 animate-pulse' />}
                                            <Image src={`${imageUrl}${crew.profile_path}`} onLoad={() => setLoaded(true)} className={`rounded-full transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`} width={50} height={50} alt={crew.name} />
                                        </>
                                        ) : (
                                        <div className='w-[50px] h-[50px] rounded-full bg-red-700 flex justify-center items-center text-white font-bold text-xl'>
                                            {crew.name[0]}
                                        </div>
                                        )}
                                </div>
                                <div className='text-center mt-2'>
                                    <h4 className=' text-white font-semibold text-[13px]'>{crew.name}</h4>
                                    <h5 className=' text-white text-[11px]'>{crew.job}</h5>
                                </div>
                            </div>
                            </React.Fragment>)}
                        </div>
                    </div>

                    <div className=' Trailers'>
                        <h3 className=' text-white text-3xl mt-7 mb-5'>Trailers</h3>

                        <div className=' flex flex-wrap gap-3'>
                            {/* trailer */}
                            {
                                videos.map((video)=> <React.Fragment key={video.id}>
                                <div className='w-full rounded-b-md bg-[#222126] sm:w-[48%]'>
                                {/* ifram */}
                                <div className='w-full'>
                                    <iframe src={getYouTubeEmbedUrl(video.key, settings)} allowFullScreen className='aspect-video w-full'></iframe>
                                </div>
                                <p className=' text-white text-center p-2 font-extrabold'>{video.name}</p>
                            </div>
                                </React.Fragment>)
                            }
                        </div>
                    </div>
                </div>

                <div className="min-w-0">
                    <div className='Details p-5 rounded-md bg-[#222128]'>
                        <h3 className='text-white font-bold text-xl'>Details</h3>
                        <ul className=' flex flex-col gap-3 mt-5'>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-gray-500 opacity-70'><span className="shrink-0">Creator</span> <span className="min-w-0 text-right">{creator}</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-gray-500 opacity-70'><span className="shrink-0">Writer</span> <span className="min-w-0 text-right" title={writer}>{writer.split(" ").slice(0,2).join(" ")}...</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-gray-500 opacity-70'><span className="shrink-0">Studio</span> <span className="min-w-0 text-right">{studio}</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-gray-500 opacity-70'><span className="shrink-0">Release Date</span> <span className="min-w-0 text-right">{response.release_date}</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-gray-500 opacity-70'><span className="shrink-0">Budget</span> <span className="min-w-0 text-right">{response.budget} USD</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-gray-500 opacity-70'><span className="shrink-0">Production Companies</span> <span className="min-w-0 text-right">{response.production_companies.map((company , index)=> 
                                <React.Fragment key={company.id}>
                                    <span>{company.name}{index < response.production_companies.length - 1 && ", "}</span>
                                </React.Fragment>)}</span></li>

                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-white mt-5'><span className="shrink-0">Status</span> <span className="min-w-0 text-right">{response.status}</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-white'><span className="shrink-0">US Release</span> <span className="min-w-0 text-right">{response.release_date}</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-white'><span className="shrink-0">Alternative Title</span> <span className="min-w-0 text-right">{response.original_title}</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-white'><span className="shrink-0">Origin Country</span> <span className="min-w-0 text-right">{response.origin_country.map((origin , index)=> 
                                <React.Fragment key={index}>
                                    <span>{origin}{index < response.production_companies.length - 1 && ", "}</span>
                                </React.Fragment>)}</span></li>
                            <li className='flex items-start justify-between gap-4 break-words border-b border-gray-500 pb-2 text-white'><span className="shrink-0">RunTime</span> <span className="min-w-0 text-right">{response.runtime} min</span></li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className=' mt-15'>
                <h3 className=' text-white text-2xl font-bold'>Recommended For You</h3>

                <div className=' mt-5 p-2 overflow-x-auto flex gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                    {
                        filteredRecommended.map((reco)=> <React.Fragment key={reco.id}>
                        <Link href={`/movies/${reco.id}`} className='flex w-[150px] shrink-0 flex-col items-center justify-center bg-[#222126] p-2 lg:w-[calc(20%_-_16px)]'>
                            <Image src={`${imageUrl}${reco.poster_path}`} className='w-[200px] aspect-[1/1.5]' width={150} height={200} alt={reco.title}/>
                            <div className='p-1'>
                                <h4 className='line-clamp-2 min-h-10 break-words text-center text-sm font-bold text-white' title={reco.title}>{reco.title}</h4>
                                <p className=' text-white text-center text-[12px]'>{reco.media_type}</p>
                            </div>
                        </Link>
                        </React.Fragment>)
                    }
                </div>
            </div>

            <div className=' mt-15'>
                <h3 className=' text-white text-2xl font-bold'>Reviews</h3>

                <div className=' mt-5 p-2 overflow-x-auto flex gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                    {
                        reviews.map((review)=> <React.Fragment key={review.id}>
                        <div className='w-[260px] shrink-0 rounded-xl border border-gray-600 bg-[#222126] p-3 lg:w-[calc(33.33%_-_16px)]'>
                            <div className=' overflow-hidden'>
                                <div className=' flex items-center gap-2'>
                                    <p className=' capitalize text-3xl text-white font-bold bg-red-700 p-2 px-4 rounded-full'>{review.author.split("").slice(0,1).join("")}</p>
                                    <div className='min-w-0'>
                                        <h5 className=' text-white font-bold'>{review.author}</h5>
                                        <h6 className=' text-white font-extralight text-[12px]'>@{review.author}</h6>
                                        <span className=' text-white text-[12px]'>{moment(review.updated_at).format('MMMM Do YYYY')}</span>
                                    </div>
                                </div>
                                <p title={review.content} className=' text-[#ffffffc2] mt-4 '>{review.content.split(" ").slice(0 ,20).join(" ")}...</p>
                            </div>
                        </div>
                        </React.Fragment>)
                    }
                </div>
            </div>
        </div>
    </section>
    </>
  )
}
