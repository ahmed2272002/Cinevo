import logo from "../../../assets/logo.png";
import Image from "next/image";
import leftbg from "../../../assets/left side.jpeg";
import {
  SiFacebook,
  SiInstagram,
  SiTiktok,
} from "@icons-pack/react-simple-icons";
import LoginButton from "@/components/LoginButton";
import { FaLinkedin } from "react-icons/fa";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Login",
};

export default async function Login() {

  return (
    <section
      className="min-h-screen bg-[#131313] bg-cover bg-center bg-no-repeat lg:h-[130vh]"
      style={{ backgroundImage: `url("${leftbg.src}")` }}
    >
      <div className="container mx-auto min-h-screen lg:h-full">
        <div className="body flex min-h-screen items-center justify-center py-24 lg:h-full lg:py-20">
          <div className="grid w-full grid-cols-1 gap-6 rounded-3xl border border-white/10 bg-white/2 p-4 backdrop-blur-sm sm:p-8 lg:grid-cols-12 lg:gap-8 lg:p-10">
            <div className="py-6 lg:col-span-7 lg:py-15">
              <div className=" relative">
                <div className="mb-7 flex items-center justify-center px-0 pt-5 sm:px-8 lg:justify-start lg:px-40">
                  <Image src={logo} width={90} height={90} alt="logo" />
                  <h1 className="[text-shadow:2px_2px_5px_black] text-6xl text-white font-black">
                    <span className=" text-red-600">C</span>inevo
                  </h1>
                </div>
                <p className="[text-shadow:2px_2px_5px_black] absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap text-xs font-light text-white sm:left-[37%] sm:translate-x-0 sm:gap-3 sm:text-base">
                  Stream{" "}
                  <span className=" text-2xl font-bold text-red-600">.</span>{" "}
                  Discover{" "}
                  <span className=" text-2xl font-bold text-red-600">.</span>{" "}
                  Enjoy
                </p>
              </div>

              <p className="[text-shadow:2px_2px_5px_black] relative mt-10 px-4 text-lg font-semibold text-white after:absolute after:-bottom-2 after:left-4 after:h-[2px] after:w-[70px] after:bg-gradient-to-r after:from-red-600 after:to-black sm:px-10 sm:text-xl lg:ps-43 lg:after:left-44">
                Your Favorite Movies, <br /> TvShows & More...{" "}
                <span className=" text-red-600">All in One Place!</span>
              </p>

              <p className="[text-shadow:2px_2px_5px_black] mt-7 px-4 text-[15px] font-extralight text-white sm:px-10 lg:ps-43">
                Explore a vast collection of movies, TV shows, and anime, with
                the latest updates and personalized recommendations just for
                you.
              </p>

              <ul className="mt-7 flex justify-center gap-4 sm:gap-8">
                <li>
                  <a
                    href={"https://www.tiktok.com/@a7mosama?_r=1&_t=ZS-9CGSWQc6LNy"}
                    className="p-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white hover:bg-red-600 duration-300 cursor-pointer block"
                  >
                    <SiTiktok size={20} />
                  </a>
                </li>
                <li>
                  <a
                    href={"https://www.facebook.com/share/1BggGLrAuU/"}
                    className="p-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white hover:bg-red-600 duration-300 cursor-pointer block"
                  >
                    <SiFacebook size={20} />
                  </a>
                </li>
                <li>
                  <a
                    href={"https://www.instagram.com/a7med_web.dev?utm_source=qr&bqrl=Zmc3MWJpdnBkemFi"}
                    className="p-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white hover:bg-red-600 duration-300 cursor-pointer block"
                  >
                    <SiInstagram size={20} />
                  </a>
                </li>
                <li>
                  <a
                    href={"https://www.linkedin.com/in/ahmed-osama-182a831ba?utm_source=share_via&utm_content=profile&utm_medium=member_android"}
                    className="p-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white hover:bg-red-600 duration-300 cursor-pointer block"
                  >
                    <FaLinkedin size={20} />
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col items-center gap-4 p-4 sm:p-8 lg:col-span-5 lg:p-15">
              <h2 className="text-center text-3xl font-semibold text-white sm:text-4xl">
                Welcome <span className=" text-red-600">Back!</span>
              </h2>
              <p className=" text-white">
                Login to Continue Your Cinevo Journey
              </p>

              <div className="w-full mt-6">
                <p className="mb-4 text-base text-shadow-2xs text-white">
                  Connect your TMDB account to get started
                </p>

                <LoginButton/>
              </div>

              <p className="text-gray-500 text-xs mt-5 leading-6">
                By continuing, you will be redirected to TMDB to authorize your
                account securely.
              </p>

              <div className="w-full h-px bg-white/10 mt-4" />

              <p className="text-gray-500 text-xs">
                Your account credentials are never shared with Cinevo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
