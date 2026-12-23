export default function Loading() {
  return (
    <div className='bg-[#101014] min-h-screen'>
      {/* Hero Skeleton */}
      <div className='relative h-[360px] w-full animate-pulse bg-zinc-800 sm:h-[440px] md:h-[500px]'>
        <div className='container absolute bottom-6 left-0 right-0 mx-auto flex flex-col items-start gap-4 sm:bottom-10 sm:flex-row sm:items-end sm:gap-8'>
          <div className='hidden h-[225px] w-[150px] shrink-0 rounded-md bg-zinc-700 sm:block' />
          <div className='flex-1 pb-4'>
            <div className='h-8 w-3/4 rounded-md bg-zinc-700 sm:h-10 sm:w-[60%]' />
            <div className='mt-4 h-4 w-2/3 rounded-md bg-zinc-700 sm:w-[40%]' />
            <div className='mt-6 flex flex-wrap gap-3'>
              <div className='w-32 h-10 bg-zinc-700 rounded-md' />
              <div className='w-32 h-10 bg-zinc-700 rounded-md' />
            </div>
          </div>
        </div>
      </div>

      <div className='container mx-auto py-8'>
        <div className='grid grid-cols-1 gap-10 lg:grid-cols-2'>
          {/* Left - Overview / Cast / Crew / Trailers */}
          <div className='min-w-0'>
            <div className='h-8 w-40 bg-zinc-800 rounded animate-pulse' />
            <div className='h-4 w-full bg-zinc-800 rounded mt-6 animate-pulse' />
            <div className='h-4 w-[80%] bg-zinc-800 rounded mt-2 animate-pulse' />

            <div className='h-8 w-24 bg-zinc-800 rounded mt-8 animate-pulse' />
            <div className='mt-5 flex gap-5 overflow-x-auto'>
              {[1,2,3,4,5].map((i) => (
                <div key={i} className='flex shrink-0 flex-col items-center gap-2'>
                  <div className='h-12 w-12 animate-pulse rounded-full bg-zinc-800' />
                  <div className='w-14 h-3 bg-zinc-800 rounded animate-pulse' />
                </div>
              ))}
            </div>

            <div className='h-8 w-24 bg-zinc-800 rounded mt-8 animate-pulse' />
            <div className='mt-5 flex gap-5 overflow-x-auto'>
              {[1,2,3,4,5].map((i) => (
                <div key={i} className='flex shrink-0 flex-col items-center gap-2'>
                  <div className='h-12 w-12 animate-pulse rounded-full bg-zinc-800' />
                  <div className='w-14 h-3 bg-zinc-800 rounded animate-pulse' />
                </div>
              ))}
            </div>

            <div className='h-8 w-28 bg-zinc-800 rounded mt-8 animate-pulse' />
            <div className='mt-5 flex flex-wrap gap-3'>
            <div className='aspect-video w-full animate-pulse rounded-md bg-zinc-800 sm:w-[48%]' />
            <div className='aspect-video w-full animate-pulse rounded-md bg-zinc-800 sm:w-[48%]' />
            </div>
          </div>

          {/* Right - Details */}
          <div className='min-w-0'>
            <div className='bg-[#222128] p-5 rounded-md'>
              <div className='h-6 w-24 bg-zinc-800 rounded animate-pulse' />
              {[1,2,3,4,5,6,7].map((i) => (
                <div key={i} className='flex justify-between mt-5'>
                  <div className='h-4 w-24 bg-zinc-800 rounded animate-pulse' />
                  <div className='h-4 w-32 bg-zinc-800 rounded animate-pulse' />
                </div>
              ))}
              <div className='h-10 w-full bg-zinc-800 rounded-md mt-6 animate-pulse' />
              <div className='h-10 w-full bg-zinc-800 rounded-md mt-2 animate-pulse' />
            </div>
          </div>
        </div>

        {/* Recommended */}
        <div className='h-7 w-52 bg-zinc-800 rounded mt-14 animate-pulse' />
        <div className='mt-5 flex gap-5 overflow-x-auto'>
          {[1,2,3,4,5].map((i) => (
            <div key={i} className='w-[150px] shrink-0 rounded-md bg-[#222128] p-2 lg:w-[calc(20%_-_16px)]'>
              <div className='w-full aspect-[1/1.5] bg-zinc-800 rounded animate-pulse' />
              <div className='h-4 w-3/4 bg-zinc-800 rounded mt-3 animate-pulse' />
            </div>
          ))}
        </div>

        {/* Reviews */}
        <div className='h-7 w-32 bg-zinc-800 rounded mt-14 animate-pulse' />
        <div className='mt-5 flex gap-5 overflow-x-auto'>
          {[1,2,3].map((i) => (
            <div key={i} className='w-[260px] shrink-0 rounded-xl bg-[#222128] p-3 lg:w-[calc(33.33%_-_16px)]'>
              <div className='flex items-center gap-2'>
                <div className='h-12 w-12 animate-pulse rounded-full bg-zinc-800' />
                <div className='flex-1'>
                  <div className='h-4 w-32 bg-zinc-800 rounded animate-pulse' />
                  <div className='h-3 w-24 bg-zinc-800 rounded mt-2 animate-pulse' />
                </div>
              </div>
              <div className='h-4 w-full bg-zinc-800 rounded mt-4 animate-pulse' />
              <div className='h-4 w-[80%] bg-zinc-800 rounded mt-2 animate-pulse' />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}