/** XHR with `credentials` + optional upload progress (no axios). */
export function xhrSendFormData(
  method: string,
  url: string,
  formData: FormData,
  options?: {
    onUploadProgress?: (percent0to100: number) => void;
    headers?: Record<string, string>;
  },
): Promise<{ ok: boolean; status: number; bodyText: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.withCredentials = true;
    if (options?.headers) {
      for (const [k, v] of Object.entries(options.headers)) {
        xhr.setRequestHeader(k, v);
      }
    }

    xhr.upload.onprogress = (e) => {
      if (options?.onUploadProgress && e.lengthComputable && e.total > 0) {
        options.onUploadProgress(
          Math.min(100, Math.round((e.loaded / e.total) * 100)),
        );
      }
    };

    xhr.onload = () => {
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        bodyText: xhr.responseText ?? '',
      });
    };
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.onabort = () => reject(new Error('Upload cancelled'));

    xhr.send(formData);
  });
}
