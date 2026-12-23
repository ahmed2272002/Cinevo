import {
  GetAccountDetails,
  GetWatchlistMovies,
  GetWatchlistTV,
} from "@/services/auth.services";
import { myFavIF } from '@/Types/myFav.type';
import { Bookmark } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Fragment } from "react";
import type { Metadata } from "next";
import type { TmdbMediaType } from "@/services/auth.services";
import WatchListButton from "@/components/common/WatchListButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Account | Watchlist",
};

export default async function WatchList() {

  const account = await GetAccountDetails();
  const [moviesResponse, tvResponse] = await Promise.all([
  GetWatchlistMovies(account.data.id),
  GetWatchlistTV(account.data.id),
]);

const watchlist: myFavIF[] = [
  ...(moviesResponse.success
    ? moviesResponse.data.results.map((item: myFavIF) => ({
        ...item,
        media_type: "movie",
      }))
    : []),

  ...(tvResponse.success
    ? tvResponse.data.results.map((item: myFavIF) => ({
        ...item,
        media_type: "tv",
      }))
    : []),
];
  
console.log(watchlist)


  return (
    <section>
      <div className="body py-3">
        <div className='flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <span className='text-white opacity-50 text-[13px]'>Your Personal Collection</span>
            <h2 className='my-2 text-2xl font-bold text-white sm:text-3xl'>My <span className=' text-red-600'>WatchList</span></h2>
            <p className='text-white opacity-50 text-[11px]'>Everything you plan to watch, carefully collected in one place.</p>
          </div>
          <div className=' p-3 bg-[#101318] rounded-md flex items-center gap-3'>
            <span className=' text-red-600 fill-red-600 bg-[#441B23] p-2 rounded-md block'><Bookmark size={25} /></span>
            <div className=' flex flex-col'>
              <p className=' text-2xl text-white font-bold'> {watchlist.length}</p>
              <span className=' text-white opacity-50 text-[10px]'>Favorite Items</span>
            </div>
          </div>
        </div>

        <div className=' mt-10'>
          <h2 className='text-white font-bold text-2xl mb-5'>Your Collection</h2>
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'>
            {
              watchlist.map((watchList)=><Fragment key={watchList.id}>
                <div className="relative min-w-0">
              <Link href={`/${watchList.media_type === "movie" ? "movies" : "tvShow"}/${watchList.id}`}>
                <Image src={`https://image.tmdb.org/t/p/w500${watchList.poster_path}`} width={150} height={200} alt={watchList.title} className='aspect-[2/3] w-full object-cover'/>
                <div className=' bg-[#101318] p-2 space-y-1' >
                  <h3 className='line-clamp-2 break-words text-[14px] font-semibold text-white'>{watchList.title ? watchList.title : watchList.name }</h3>
                  <p className='text-white/50 text-[12px]'>{watchList.release_date?.slice(0, 4) ? watchList.release_date?.slice(0, 4) : watchList.first_air_date?.slice(0, 4)} . ⭐ {watchList.vote_average.toFixed(1)}</p>
                </div>
              </Link>
              <WatchListButton id={watchList.id} mediaType={watchList.media_type as TmdbMediaType} className="absolute right-2 top-2 z-10" />
            </div>
              </Fragment>)
            }
          </div>
        </div>
      </div>
    </section>
  )
}
