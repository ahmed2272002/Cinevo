import React from "react";
import bg from "../../../assets/bg account.jpeg";
import { GetAccountDetails, GetFavoriteMovies, GetRatedMovies, GetWatchlistMovies } from "@/services/auth.services";

export const dynamic = "force-dynamic";
import { MyAccountIF } from "@/Types/myAccount.type";
import Image from "next/image";
import {
  Bookmark,
  Clock,
  Heart,
  Mail,
  User,
  User2,
  UserRoundPlus,
} from "lucide-react";
import AccountChart from "@/components/MyAccount/AccountChart";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Account",
};
export default async function MyAccount() {
  const response = await GetAccountDetails();
  const data: MyAccountIF = response.data;

  if (!response.success) {
    return <div>Failed to load account</div>;
  }


  const [favorites, watchlist, rated] = await Promise.all([
  GetFavoriteMovies(data.id),
  GetWatchlistMovies(data.id),
  GetRatedMovies(data.id),
]);

const chartData = [
  {
    name: "Favorites",
    movies: favorites.success ? favorites.data.total_results : 0,
  },
  {
    name: "Watchlist",
    movies: watchlist.success ? watchlist.data.total_results : 0,
  },
  {
    name: "Rated",
    movies: rated.success ? rated.data.total_results : 0,
  },
];

  return (
    <section>
      <div>
        <div className="body">
          <div
            className="flex min-h-[300px] items-center bg-cover bg-center bg-no-repeat p-4 sm:p-8 lg:p-10"
            style={{ backgroundImage: `url("${bg.src}")` }}
          >
            <div className="avatar flex w-full flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="left flex min-w-0 items-center gap-4 sm:gap-5">
                <div>
                  {data.avatar.tmdb.avatar_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w185${data.avatar.tmdb.avatar_path}`}
                      width={150}
                      height={150}
                      className="h-20 w-20 object-cover sm:h-[150px] sm:w-[150px]"
                      alt={data.username}
                    ></Image>
                  ) : (
                    <span className="p-5 block rounded-full bg-gray-500">
                      <User2 className="text-white" size={50} />
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="break-words text-2xl font-semibold text-white sm:text-3xl">
                    {data.username}
                  </h2>
                  <h3 className="text-white font-light opacity-70 mt-2">
                    TMDB Account
                  </h3>
                  <span className="text-white font-extralight opacity-70 mt-1 block">
                    Movie Lover . Always Exploring!
                  </span>
                </div>
              </div>
              <div className="w-full max-w-[250px] rounded-md border border-gray-400 bg-black/60 p-3 sm:w-[250px]">
                <h2 className=" text-white text-xl font-semibold">
                  Account State
                </h2>
                <ul className="mt-5 px-3 space-y-4">
                  <li className="text-white flex gap-3">
                    <Heart size={23} className="fill-white" />{" "}
                    <p className="flex flex-col">
                      <span className=" text-[12px] font-light text-white opacity-70">
                        Favorites
                      </span>{" "}
                      <span className="font-bold text-xl">{favorites.success ? favorites.data.total_results : 0}</span>
                    </p>
                  </li>
                  <li className="text-white flex gap-3">
                    <Bookmark size={23} className=" fill-white" />{" "}
                    <p className="flex flex-col">
                      <span className=" text-[12px] font-light text-white opacity-70">
                        WatchList
                      </span>{" "}
                      <span className="font-bold text-xl">{watchlist.success ? watchlist.data.total_results : 0}</span>
                    </p>
                  </li>
                  <li className="text-white flex gap-3">
                    <Clock size={23} />{" "}
                    <p className="flex flex-col">
                      <span className=" text-[12px] font-light text-white opacity-70">
                        Watched
                      </span>{" "}
                      <span className="font-bold text-xl">{rated.success ? rated.data.total_results : 0}</span>
                    </p>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-md bg-white/10 p-3 py-4 lg:col-span-4">
              <h2 className="px-2 text-white flex items-center gap-3 text-xl font-semibold">
                <User2 size={25} /> Profile Information
              </h2>
              <hr className="my-3 opacity-20" />
              <ul className=" mt-5 flex flex-col gap-3">
                <li className=" flex  items-center gap-3">
                  <span className=" block p-2 rounded-full bg-black/40 w-fit text-white">
                    <User />
                  </span>
                  <div>
                    <span className="text-white opacity-50 text-[12px]">
                      UserName
                    </span>
                    <p className=" text-white text-[15px] font-semibold">
                      {data.username}
                    </p>
                  </div>
                </li>
                <li className=" flex  items-center gap-3">
                  <span className=" block p-2 rounded-full bg-black/40 w-fit text-white">
                    <UserRoundPlus />
                  </span>
                  <div>
                    <span className="text-white opacity-50 text-[12px]">
                      Name
                    </span>
                    <p className=" text-white text-[15px] font-semibold">
                      {data.name ? data.name : "Not Provided"}
                    </p>
                  </div>
                </li>
                <li className=" flex  items-center gap-3">
                  <span className=" block p-2 rounded-full bg-black/40 w-fit text-white">
                    <Mail />
                  </span>
                  <div>
                    <span className="text-white opacity-50 text-[12px]">
                      Email
                    </span>
                    <p className=" text-white text-[15px] font-semibold">
                      Not Provided
                    </p>
                  </div>
                </li>
              </ul>
            </div>


            <div className="min-w-0 rounded-md bg-white/10 p-3 py-4 lg:col-span-8">
                <AccountChart chartData={chartData} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
