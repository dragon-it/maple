import { useEffect, useState } from "react";

// 이번에 뽑힌 이미지만 디코딩하고, 이전 뽑기의 늦은 응답은 무시함
export default function useCardImages(results) {
  const [imageState, setImageState] = useState({
    results: null,
    retryKey: 0,
    statuses: {},
  });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    const urls = [...new Set(results.map((character) => character.image))];
    const images = [];

    setImageState((previous) => ({
      results,
      retryKey,
      statuses: Object.fromEntries(
        urls.map((url) => [
          url,
          previous.results === results && previous.statuses[url] === "ready"
            ? "ready"
            : "loading",
        ]),
      ),
    }));

    const updateStatus = (url, status) => {
      if (!active) return;
      setImageState((previous) => {
        if (
          !active ||
          previous.results !== results ||
          previous.retryKey !== retryKey
        ) {
          return previous;
        }
        return {
          ...previous,
          statuses: { ...previous.statuses, [url]: status },
        };
      });
    };

    const loadImage = (url, retried = false) => {
      const image = new Image();
      let settled = false;
      images.push(image);

      const fail = () => {
        if (!active || settled) return;
        settled = true;
        image.onload = null;
        image.onerror = null;
        // 일시적인 로딩·디코딩 실패는 한 번 더 확인한 뒤에만 실패로 표시함
        if (!retried) loadImage(url, true);
        else updateStatus(url, "error");
      };

      image.onload = async () => {
        try {
          await image.decode();
          if (!active || settled) return;
          settled = true;
          image.onload = null;
          image.onerror = null;
          updateStatus(url, "ready");
        } catch {
          fail();
        }
      };
      image.onerror = fail;
      image.src = url;
    };

    urls.forEach((url) => loadImage(url));

    return () => {
      active = false;
      images.forEach((image) => {
        image.onload = null;
        image.onerror = null;
      });
    };
  }, [results, retryKey]);

  // 새 뽑기 직후에는 이전 카드의 준비 상태를 재사용하지 않음
  const imageStatuses = results.map((character) =>
    imageState.results === results && imageState.retryKey === retryKey
      ? imageState.statuses[character.image] ?? "loading"
      : "loading",
  );

  return {
    imageStatuses,
    retryImages: () => setRetryKey((key) => key + 1),
  };
}
