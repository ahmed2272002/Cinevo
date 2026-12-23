
"use server";

import { cookies } from "next/headers";

const baseURL = process.env.TMDB_BASE_URL;

export async function CreateRequestToken() {
  const response = await fetch(`${baseURL}/authentication/token/new`, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
    },
    cache: "no-store",
  });

  return await response.json();
}

export async function GetAccountDetails() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("tmdb_session_id")?.value;

    if (!sessionId) {
      return {
        success: false,
        message: "User is not authenticated",
      };
    }

    const response = await fetch(
      `${baseURL}/account?session_id=${encodeURIComponent(sessionId)}`,
      {
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("TMDB Account Error:", data);

      return {
        success: false,
        message: "Failed to get account details",
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Get Account Details Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
}



export async function Logout() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("tmdb_session_id")?.value;

  if (!sessionId) {
    cookieStore.delete("tmdb_session_id");
    return { success: true };
  }

  try {
    const response = await fetch(`${baseURL}/authentication/session`, {
      method: "DELETE",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
      },
      body: JSON.stringify({
        session_id: sessionId,
      }),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.error("TMDB Logout Error:", data);
      return {
        success: false,
        message: "Unable to log out. Please try again.",
      };
    }
  } catch (error) {
    console.error("Logout Error:", error);
    return {
      success: false,
      message: "Unable to log out. Please try again.",
    };
  }

  cookieStore.delete("tmdb_session_id");

  return { success: true };
}




type AccountMovieList = "favorite/movies" | "favorite/tv" | "watchlist/movies" | "watchlist/tv" | "rated/movies";
export type TmdbMediaType = "movie" | "tv";

async function GetAccountMovieList(
  accountId: number,
  listType: AccountMovieList,
  page = 1
) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("tmdb_session_id")?.value;

    if (!sessionId) {
      return {
        success: false,
        message: "User is not authenticated",
      };
    }

    const response = await fetch(
      `${baseURL}/account/${accountId}/${listType}?session_id=${encodeURIComponent(sessionId)}&page=${page}`,
      {
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("TMDB Account List Error:", data);

      return {
        success: false,
        message: "Failed to get account list",
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Get Account List Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
}

export async function GetFavoriteMovies(accountId: number) {
  return GetAccountMovieList(accountId, "favorite/movies");
}

export async function GetFavoriteTV(accountId: number) {
  return GetAccountMovieList(accountId, "favorite/tv");
}

export async function GetCurrentFavoriteIds() {
  const account = await GetAccountDetails();

  if (!account.success) {
    return {
      success: false,
      unauthenticated: true,
      message: account.message,
    };
  }

  try {
    const [movies, tv] = await Promise.all([
      GetAllAccountMediaIds(account.data.id, "favorite/movies"),
      GetAllAccountMediaIds(account.data.id, "favorite/tv"),
    ]);

    if (!movies.success || !tv.success) {
      return {
        success: false,
        message: "Failed to get favorite items.",
      };
    }

    return {
      success: true,
      ids: [
        ...movies.ids.map((id: number) => `movie:${id}`),
        ...tv.ids.map((id: number) => `tv:${id}`),
      ],
    };
  } catch (error) {
    console.error("Get Favorites Error:", error);
    return {
      success: false,
      message: "Something went wrong while loading favorites.",
    };
  }
}

export async function GetCurrentWatchlistIds() {
  const account = await GetAccountDetails();

  if (!account.success) {
    return {
      success: false,
      unauthenticated: true,
      message: account.message,
    };
  }

  try {
    const [movies, tv] = await Promise.all([
      GetAllAccountMediaIds(account.data.id, "watchlist/movies"),
      GetAllAccountMediaIds(account.data.id, "watchlist/tv"),
    ]);

    if (!movies.success || !tv.success) {
      return {
        success: false,
        message: "Failed to get watchlist items.",
      };
    }

    return {
      success: true,
      ids: [
        ...movies.ids.map((id: number) => `movie:${id}`),
        ...tv.ids.map((id: number) => `tv:${id}`),
      ],
    };
  } catch (error) {
    console.error("Get Watchlist Error:", error);
    return {
      success: false,
      message: "Something went wrong while loading the watchlist.",
    };
  }
}

async function GetAllAccountMediaIds(
  accountId: number,
  listType:
    | "favorite/movies"
    | "favorite/tv"
    | "watchlist/movies"
    | "watchlist/tv"
) {
  const firstPage = await GetAccountMovieList(accountId, listType);

  if (!firstPage.success) {
    return { success: false as const, ids: [] as number[] };
  }

  const ids = firstPage.data.results.map((item: { id: number }) => item.id);

  for (let page = 2; page <= firstPage.data.total_pages; page += 1) {
    const response = await GetAccountMovieList(accountId, listType, page);

    if (!response.success) {
      return { success: false as const, ids: [] as number[] };
    }

    ids.push(...response.data.results.map((item: { id: number }) => item.id));
  }

  return { success: true as const, ids };
}

export async function UpdateFavorite(
  mediaId: number,
  mediaType: TmdbMediaType,
  favorite: boolean
) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("tmdb_session_id")?.value;

  if (!sessionId) {
    return {
      success: false,
      unauthenticated: true,
      message: "User is not authenticated.",
    };
  }

  const account = await GetAccountDetails();

  if (!account.success) {
    return {
      success: false,
      unauthenticated: true,
      message: account.message,
    };
  }

  try {
    const response = await fetch(
      `${baseURL}/account/${account.data.id}/favorite?session_id=${encodeURIComponent(sessionId)}`,
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
        },
        body: JSON.stringify({
          media_type: mediaType,
          media_id: mediaId,
          favorite,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok || data.success !== true) {
      console.error("TMDB Favorite Error:", data);
      return {
        success: false,
        message: "Unable to update favorites. Please try again.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Update Favorite Error:", error);
    return {
      success: false,
      message: "Unable to update favorites. Please try again.",
    };
  }
}

export async function UpdateWatchlist(
  mediaId: number,
  mediaType: TmdbMediaType,
  watchlist: boolean
) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("tmdb_session_id")?.value;

  if (!sessionId) {
    return {
      success: false,
      unauthenticated: true,
      message: "User is not authenticated.",
    };
  }

  const account = await GetAccountDetails();

  if (!account.success) {
    return {
      success: false,
      unauthenticated: true,
      message: account.message,
    };
  }

  try {
    const response = await fetch(
      `${baseURL}/account/${account.data.id}/watchlist?session_id=${encodeURIComponent(sessionId)}`,
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
        },
        body: JSON.stringify({
          media_type: mediaType,
          media_id: mediaId,
          watchlist,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok || data.success !== true) {
      console.error("TMDB Watchlist Error:", data);
      return {
        success: false,
        message: "Unable to update the watchlist. Please try again.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Update Watchlist Error:", error);
    return {
      success: false,
      message: "Unable to update the watchlist. Please try again.",
    };
  }
}

export async function GetWatchlistMovies(accountId: number) {
  return GetAccountMovieList(accountId, "watchlist/movies");
}

export async function GetWatchlistTV(accountId: number) {
  return GetAccountMovieList(accountId, "watchlist/tv");
}

export async function GetRatedMovies(accountId: number) {
  return GetAccountMovieList(accountId, "rated/movies");
}
