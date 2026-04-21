export function TailwindPlusPricing() {
  return (
    <div className="max-lg:line-t max-lg:mt-10 lg:col-start-2 lg:row-span-2 flex bg-gray-950/5 py-[calc(--spacing(2)+1px)] max-lg:-mx-px max-lg:px-[calc(--spacing(2)+1px)] lg:-mr-px lg:border-l lg:border-gray-950/5 lg:pr-[calc(--spacing(2)+1px)] ">
      <div className="grid grid-cols-1 gap-y-6 rounded-2xl bg-gray-950 p-6 sm:rounded-4xl sm:p-10">
        <p className="text-gray-300 font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase">
          Get everything with <span className="sr-only">Tailwind Plus</span>
        </p>
        <svg viewBox="0 0 176 21" className="h-7 text-white">
          <path className="fill-sky-400" d="M17.183 0C12.6 0 9.737 2.291 8.59 6.873c1.719-2.29 3.723-3.15 6.014-2.577 1.307.326 2.242 1.274 3.275 2.324 1.685 1.71 3.635 3.689 7.894 3.689 4.582 0 7.445-2.291 8.591-6.872-1.718 2.29-3.723 3.15-6.013 2.576-1.308-.326-2.243-1.274-3.276-2.324C23.39 1.98 21.44 0 17.183 0ZM8.59 10.309C4.01 10.309 1.145 12.6 0 17.182c1.718-2.291 3.723-3.15 6.013-2.577 1.308.326 2.243 1.274 3.276 2.324 1.685 1.71 3.635 3.689 7.894 3.689 4.582 0 7.445-2.29 8.59-6.872-1.718 2.29-3.722 3.15-6.013 2.577-1.307-.327-2.242-1.276-3.276-2.325-1.684-1.71-3.634-3.689-7.893-3.689Z" clipRule="evenodd" fillRule="evenodd"></path>
          <path className="fill-current" d="M51.547 8.688h-3v5.803c0 1.548 1.016 1.524 3 1.427v2.346c-4.015.483-5.611-.629-5.611-3.773V8.688H43.71V6.172h2.225V2.925l2.612-.774v4.021h2.998v2.516Zm11.43-2.516h2.61v12.092h-2.61v-1.741c-.92 1.28-2.346 2.055-4.233 2.055-3.288 0-6.021-2.78-6.021-6.36 0-3.603 2.733-6.36 6.021-6.36 1.886 0 3.313.774 4.233 2.032V6.172Zm-3.821 9.915c2.176 0 3.82-1.62 3.82-3.87 0-2.248-1.644-3.868-3.82-3.868-2.177 0-3.821 1.62-3.821 3.869s1.644 3.87 3.82 3.87ZM69.94 4.36a1.687 1.687 0 0 1-1.668-1.669c.002-.443.179-.868.491-1.18a1.662 1.662 0 0 1 2.354 0c.312.312.49.737.491 1.18 0 .895-.75 1.669-1.668 1.669Zm-1.306 13.905V6.172h2.612v12.092h-2.612Zm5.635 0V.609h2.611v17.654H74.27ZM93.834 6.172h2.757l-3.797 12.092h-2.563l-2.516-8.15-2.539 8.15h-2.563L78.816 6.172h2.757l2.346 8.343 2.54-8.343h2.49l2.514 8.343 2.37-8.343ZM99.83 4.36c-.92 0-1.669-.774-1.669-1.669.002-.443.18-.868.492-1.18a1.661 1.661 0 0 1 2.354 0c.313.312.49.737.492 1.18 0 .895-.75 1.669-1.669 1.669Zm-1.306 13.905V6.172h2.612v12.092h-2.612ZM110.52 5.858c2.708 0 4.643 1.838 4.643 4.982v7.423h-2.612v-7.158c0-1.838-1.064-2.804-2.708-2.804-1.717 0-3.071 1.015-3.071 3.482v6.48h-2.612V6.174h2.612V7.72c.798-1.257 2.103-1.862 3.748-1.862Zm17.024-4.522h2.612v16.927h-2.612v-1.741c-.918 1.282-2.345 2.055-4.231 2.055-3.289 0-6.022-2.78-6.022-6.36 0-3.603 2.733-6.36 6.022-6.36 1.886 0 3.313.774 4.231 2.032V1.336Zm-3.821 14.751c2.177 0 3.821-1.62 3.821-3.87 0-2.248-1.644-3.868-3.821-3.868-2.176 0-3.82 1.62-3.82 3.869s1.644 3.87 3.82 3.87Z" clipRule="evenodd" fillRule="evenodd"></path>
          <path className="fill-sky-400" d="M170.982 18.501c-2.467 0-4.088-1.19-4.744-2.984l2.036-1.19c.431 1.121 1.276 1.846 2.777 1.846 1.432 0 1.932-.604 1.932-1.277 0-.897-.811-1.242-2.605-1.76-1.845-.534-3.639-1.31-3.639-3.605 0-2.277 1.897-3.588 3.967-3.588 1.984 0 3.502 1.018 4.313 2.709l-2.001 1.155c-.432-.914-1.087-1.552-2.312-1.552-1 0-1.587.517-1.587 1.207 0 .742.466 1.139 2.294 1.69 1.915.605 3.951 1.243 3.951 3.71 0 2.26-1.812 3.64-4.382 3.64ZM158.711 18.502c-2.639 0-4.606-1.587-4.606-4.192V6.185h2.364v7.935c0 1.173.621 2.053 2.242 2.053 1.622 0 2.243-.88 2.243-2.053V6.185h2.38v8.125c0 2.605-1.966 4.192-4.623 4.192ZM147.056 15.983h4.606v2.277h-6.986V6.185h2.38v9.798ZM137.623 6.185c2.329 0 4.123 1.794 4.123 4.054 0 2.26-1.794 4.054-4.123 4.054h-2.121v3.967h-2.381V6.185h4.502Zm0 5.882c1.018 0 1.76-.793 1.76-1.828 0-1.052-.742-1.829-1.76-1.829h-2.121v3.657h2.121Z"></path>
        </svg>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-x-4">
              <p className="text-6xl font-light text-white *:font-medium">€<span>249</span></p>
              <div>
                <p className="text-sm/6 font-semibold text-white">one time payment</p>
                <p className="text-sm/6 text-gray-300">plus local taxes</p>
              </div>
            </div>
            <a className="inline-flex justify-center rounded-full px-4 py-2 text-sm/6 font-semibold bg-white text-gray-950 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" aria-label="Get Tailwind Plus for €249" href="/plus#pricing">
              Get Tailwind Plus
            </a>
          </div>
        </div>
        <p className="max-w-2xl text-sm/7 text-gray-300">
          Get lifetime access to the marketing, application UI, and ecommerce components, all of our site templates, as well as our Catalyst UI Kit for a single one-time purchase.
        </p>
        <hr className="border-t-white/10" />
        <h4 className="sr-only">All-access features</h4>
        <div className="@container">
          <ul className="group grid grid-cols-1 gap-x-10 gap-y-6 text-sm/7 text-gray-600 data-dark:text-gray-300 @3xl:grid-cols-2" role="list" data-dark="true">
            <li className="grid max-w-2xl grid-cols-[auto_1fr] gap-6">
              <svg aria-hidden="true" viewBox="0 0 22 22" className="h-7 w-5.5">
                <path className="fill-sky-400/25" d="M22 11c0 6.075-4.925 11-11 11S0 17.075 0 11 4.925 0 11 0s11 4.925 11 11Z"></path>
                <path className="fill-sky-400/25" d="M11 21c5.523 0 10-4.477 10-10S16.523 1 11 1 1 5.477 1 11s4.477 10 10 10Zm0 1c6.075 0 11-4.925 11-11S17.075 0 11 0 0 4.925 0 11s4.925 11 10 11Z" clipRule="evenodd" fillRule="evenodd"></path>
                <path className="fill-sky-400" d="m14.684 7.82-4.079 6.992L7.293 11.5 8 10.793l2.395 2.395 3.425-5.872.864.504Z" clipRule="evenodd" fillRule="evenodd"></path>
              </svg>
              <p><strong className="font-semibold text-gray-950 group-data-dark:text-white">Over 500+ UI blocks</strong> — everything you need to build beautiful marketing sites, application UIs, ecommerce stores, and more.</p>
            </li>
            <li className="grid max-w-2xl grid-cols-[auto_1fr] gap-6">
              <svg aria-hidden="true" viewBox="0 0 22 22" className="h-7 w-5.5">
                <path className="fill-sky-400/25" d="M22 11c0 6.075-4.925 11-11 11S0 17.075 0 11 4.925 0 11 0s11 4.925 11 11Z"></path>
                <path className="fill-sky-400/25" d="M11 21c5.523 0 10-4.477 10-10S16.523 1 11 1 1 5.477 1 11s4.477 10 10 10Zm0 1c6.075 0 11-4.925 11-11S17.075 0 11 0 0 4.925 0 11s4.925 11 10 11Z" clipRule="evenodd" fillRule="evenodd"></path>
                <path className="fill-sky-400" d="m14.684 7.82-4.079 6.992L7.293 11.5 8 10.793l2.395 2.395 3.425-5.872.864.504Z" clipRule="evenodd" fillRule="evenodd"></path>
              </svg>
              <p><strong className="font-semibold text-gray-950 group-data-dark:text-white">Every site template</strong> — beautifully designed, expertly crafted website templates built with modern technologies like React and Next.js.</p>
            </li>
            <li className="grid max-w-2xl grid-cols-[auto_1fr] gap-6">
              <svg aria-hidden="true" viewBox="0 0 22 22" className="h-7 w-5.5">
                <path className="fill-sky-400/25" d="M22 11c0 6.075-4.925 11-11 11S0 17.075 0 11 4.925 0 11 0s11 4.925 11 11Z"></path>
                <path className="fill-sky-400/25" d="M11 21c5.523 0 10-4.477 10-10S16.523 1 11 1 1 5.477 1 11s4.477 10 10 10Zm0 1c6.075 0 11-4.925 11-11S17.075 0 11 0 0 4.925 0 11s4.925 11 10 11Z" clipRule="evenodd" fillRule="evenodd"></path>
                <path className="fill-sky-400" d="m14.684 7.82-4.079 6.992L7.293 11.5 8 10.793l2.395 2.395 3.425-5.872.864.504Z" clipRule="evenodd" fillRule="evenodd"></path>
              </svg>
              <p><strong className="font-semibold text-gray-950 group-data-dark:text-white">Catalyst UI kit</strong> — a starter kit for building your own component systems with React and Tailwind CSS.</p>
            </li>
            <li className="grid max-w-2xl grid-cols-[auto_1fr] gap-6">
              <svg aria-hidden="true" viewBox="0 0 22 22" className="h-7 w-5.5">
                <path className="fill-sky-400/25" d="M22 11c0 6.075-4.925 11-11 11S0 17.075 0 11 4.925 0 11 0s11 4.925 11 11Z"></path>
                <path className="fill-sky-400/25" d="M11 21c5.523 0 10-4.477 10-10S16.523 1 11 1 1 5.477 1 11s4.477 10 10 10Zm0 1c6.075 0 11-4.925 11-11S17.075 0 11 0 0 4.925 0 11s4.925 11 10 11Z" clipRule="evenodd" fillRule="evenodd"></path>
                <path className="fill-sky-400" d="m14.684 7.82-4.079 6.992L7.293 11.5 8 10.793l2.395 2.395 3.425-5.872.864.504Z" clipRule="evenodd" fillRule="evenodd"></path>
              </svg>
              <p><strong className="font-semibold text-gray-950 group-data-dark:text-white">Private community</strong> — join an exclusive members-only Discord where you can connect with other designers and developers.</p>
            </li>
          </ul>
        </div>
        <p className="mt-4 rounded-xl bg-white/10 p-6 text-sm/7 text-gray-300 sm:rounded-2xl">
          <svg aria-hidden="true" viewBox="0 0 16 28" fill="none" className="mr-2 inline-block h-7 w-4">
            <path d="M6.00009 19.5C7.46126 19.5 8.85879 19.2275 10.1446 18.7305C10.3352 18.6569 10.5054 18.5508 10.6492 18.4215C11.1036 18.0128 11.2947 17.3712 11.0339 16.7807C10.768 16.1783 10.3971 15.6327 9.94444 15.167C8.94508 14.1388 7.54718 13.5 6.00009 13.5C3.75222 13.5 1.81932 14.8485 0.966222 16.7807C0.622968 17.5581 1.06286 18.4241 1.85555 18.7305C3.14138 19.2275 4.53891 19.5 6.00009 19.5Z" className="fill-gray-600"></path>
            <path d="M8.50009 9C8.50009 10.3807 7.3808 11.5 6.00009 11.5C4.61937 11.5 3.50009 10.3807 3.50009 9C3.50009 7.61929 4.61937 6.5 6.00009 6.5C7.3808 6.5 8.50009 7.61929 8.50009 9Z" className="fill-gray-600"></path>
            <path d="M9.94436 15.167C10.5215 14.7474 11.2319 14.5 12 14.5C13.4062 14.5 14.6188 15.3293 15.1752 16.5256C15.546 17.3226 14.9302 18.1582 14.0653 18.3151C13.3953 18.4366 12.705 18.5 12 18.5C11.543 18.5 11.0922 18.4733 10.6491 18.4215M9.94436 15.167C8.945 14.1388 7.5471 13.5 6 13.5C3.75214 13.5 1.81923 14.8485 0.966138 16.7807C0.622884 17.5581 1.06277 18.4241 1.85546 18.7305C3.14129 19.2275 4.53882 19.5 6 19.5C7.46118 19.5 8.85871 19.2275 10.1445 18.7305C10.3351 18.6569 10.5053 18.5508 10.6491 18.4215M9.94436 15.167C10.397 15.6327 10.7679 16.1783 11.0339 16.7807C11.2946 17.3712 11.1035 18.0128 10.6491 18.4215M8.5 9C8.5 10.3807 7.38071 11.5 6 11.5C4.61929 11.5 3.5 10.3807 3.5 9C3.5 7.61929 4.61929 6.5 6 6.5C7.38071 6.5 8.5 7.61929 8.5 9ZM13.5 11C13.5 11.8284 12.8284 12.5 12 12.5C11.1716 12.5 10.5 11.8284 10.5 11C10.5 10.1716 11.1716 9.5 12 9.5C12.8284 9.5 13.5 10.1716 13.5 11Z" className="stroke-white"></path>
          </svg>
          <strong className="font-semibold text-white">Available for teams</strong> — get access to all of our templates and components, plus any future updates, for your entire team.
        </p>
      </div>
    </div>
  );
} 