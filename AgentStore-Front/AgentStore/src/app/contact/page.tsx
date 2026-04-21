'use client';

import { useState } from 'react';
import Image from 'next/image';

interface FormData {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  expertise: string;
  message: string;
}

export default function ContactPage() {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    phone: '',
    expertise: '',
    message: '',
  });
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setFormData({
          firstName: '',
          lastName: '',
          company: '',
          email: '',
          phone: '',
          expertise: '',
          message: '',
        });
      } else {
        setStatus('error');
        setErrorMessage(data.error || 'Failed to send message');
      }
    } catch (error) {
      setStatus('error');
      setErrorMessage('Failed to send message. Please try again.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const expertiseAreas = [
    'Financial Analysis & ALM',
    'Risk Management',
    'AI & Machine Learning',
    'Business Intelligence',
    'Strategic Consulting',
    'Digital Transformation',
    'Other'
  ];

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      {/* Hero Section */}
      <div className="line-b">
        <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
          <div className="relative pt-12 sm:pt-20 xl:border-r xl:border-gray-950/5 xl:py-40">
            <div className="max-xl:line-y xl:line-y/half px-2 py-2 max-sm:px-4">
              <p className="sm:hidden font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase text-gray-600">
                Expert AI Solutions
              </p>
              <p className="max-sm:hidden font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase text-gray-600">
                Connect with TalentPerformer Experts
              </p>
              <h1 className="mt-2 max-w-3xl text-5xl tracking-tight sm:text-6xl text-pretty">
                Transform your business with cutting-edge AI solutions and strategic insights.
        </h1>
            </div>
            <div className="max-xl:line-y xl:line-y/half mt-5 px-2 py-2 max-sm:px-4">
              <div className="flex flex-wrap gap-10">
                <div className="flex items-center gap-3 text-sm/6 font-semibold text-gray-950">
                  <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
                    <path d="M16 4v24M4 16h24" strokeWidth="2" strokeLinecap="round"></path>
                    <circle cx="16" cy="16" r="12" strokeWidth="2"></circle>
                  </svg>
                  AI Softwares
                </div>
                <div className="flex items-center gap-3 text-sm/6 font-semibold text-gray-950">
                  <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
                    <rect x="6" y="6" width="20" height="20" rx="2" strokeWidth="2"></rect>
                    <path d="M11 16l3 3 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                  </svg>
                  On Cloud or on-premices
                </div>
                <div className="flex items-center gap-3 text-sm/6 font-semibold text-gray-950">
                  <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
                    <circle cx="16" cy="12" r="4" strokeWidth="2"></circle>
                    <path d="M16 16v12M12 24h8" strokeWidth="2" strokeLinecap="round"></path>
                  </svg>
                  Custom made
                </div>
              </div>
            </div>
            <div className="max-xl:line-y xl:line-y/half mt-5 px-2 py-2 max-sm:px-4">
              <p className="max-w-2xl text-lg/7 font-medium text-pretty text-gray-600">
                Our team of experts is ready to help you with the tailor made build of an AI software for one of your business processes & deploying it on Cloud or on-premices.
              </p>
            </div>
            <div className="max-xl:line-y xl:line-y/half mt-8 flex gap-4 px-2 py-2 max-sm:flex-col max-sm:gap-2 max-sm:px-4">
              <a className="gap-2 inline-flex justify-center rounded-full px-4 py-2 text-sm/6 font-semibold bg-gray-950 text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-950" href="#contact-form">
                Contact Us
                <svg fill="currentColor" aria-hidden="true" viewBox="0 0 10 10" className="-mr-0.5 w-2.5">
                  <path d="M4.85355 0.146423L9.70711 4.99998L4.85355 9.85353L4.14645 9.14642L7.79289 5.49998H0V4.49998H7.79289L4.14645 0.85353L4.85355 0.146423Z"></path>
                </svg>
              </a>
              <a className="inline-flex justify-center rounded-full px-4 py-2 text-sm/6 font-semibold text-gray-950 ring-1 ring-gray-950/10 hover:ring-gray-950/20" href="/agents">
                View Agents
              </a>
            </div>
          </div>
          <div className="relative max-xl:h-84 flex items-center justify-center p-8">
            <div className="relative w-full max-w-2xl">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl shadow-2xl">
                <Image
                  src="/tp.webp"
                  alt="TalentPerformer Experts"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expertise Areas Section */}
      <section className="isolate mt-0">
        <div className="line-y px-4 py-2 sm:px-2">
          <p className="text-[#35d399] font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
            Our Expertise
          </p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-2.5xl/14">
            World-Class Talent at Your Service
          </h2>
          <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
            Our experts are Builders. They replicate features of millions dollars funded AI companies in their practice days.
          </p>
        </div>

        <div className="mx-auto mt-16 max-w-7xl px-6 lg:px-8">
          <div className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3 mx-auto">
            <div className="flex flex-col items-center gap-4">
              <a 
                href="https://www.linkedin.com/feed/update/urn:li:activity:7349696620386521088"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#35d399] hover:text-[#2cc184] transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
                View on LinkedIn
              </a>
              <iframe 
                src="https://www.linkedin.com/embed/feed/update/urn:li:activity:7349696620386521088" 
                height="400" 
                width="100%" 
                frameBorder="0" 
                allowFullScreen={true}
                title="LinkedIn Video 1"
                className="rounded-lg"
              />
            </div>

            <div className="flex flex-col items-center gap-4">
              <a 
                href="https://www.linkedin.com/feed/update/urn:li:activity:7349465877613801473"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#35d399] hover:text-[#2cc184] transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
                View on LinkedIn
              </a>
              <iframe 
                src="https://www.linkedin.com/embed/feed/update/urn:li:activity:7349465877613801473" 
                height="400" 
                width="100%" 
                frameBorder="0" 
                allowFullScreen={true}
                title="LinkedIn Video 2"
                className="rounded-lg"
              />
            </div>

            <div className="flex flex-col items-center gap-4">
              <a 
                href="https://www.linkedin.com/feed/update/urn:li:activity:7348218041324695552"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#35d399] hover:text-[#2cc184] transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
                View on LinkedIn
              </a>
              <iframe 
                src="https://www.linkedin.com/embed/feed/update/urn:li:activity:7348218041324695552" 
                height="400" 
                width="100%" 
                frameBorder="0" 
                allowFullScreen={true}
                title="LinkedIn Video 3"
                className="rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="isolate mt-40" id="contact-form">
        <div className="line-y px-4 py-2 sm:px-2">
          <p className="text-[#35d399] font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
            Contact
          </p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-2.5xl/14">
            Get in Touch
          </h2>
          <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
            Fill out the form below and we'll get back to you as soon as possible.
          </p>
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-24 sm:pb-32 lg:px-8 mt-12">
          <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-12">
            
            {/* Contact Information Card */}
            <div className="rounded-3xl bg-gray-950 p-10 flex flex-col justify-center">
              <div className="mb-8">
                <span className="text-2xl font-bold tracking-tight text-white">
                  <span>Talent</span>
                  <span className="text-[#35d399]">Performer</span>
                </span>
              </div>

              <h3 className="text-3xl font-bold text-[#35d399] mb-4">Contact Us</h3>
              <p className="text-base text-gray-300 mb-8">Feel free to reach out to us!</p>

              <div className="space-y-6">
                {/* Phone */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#35d399]/20">
                    <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-lg text-white">+212 750 123 150</p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#35d399]/20">
                    <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-lg text-white">contact@talentperformer.com</p>
                  </div>
                </div>

                {/* Website */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#35d399]/20">
                    <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-lg text-white">Talentperformer.com</p>
                  </div>
                </div>

                {/* Availability */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#35d399]/20">
                    <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-lg text-white">Any time zone - English, French</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="rounded-3xl bg-gray-100/50 p-10">

          {status === 'success' && (
            <div className="mt-6 rounded-md bg-green-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    Message sent successfully! We'll be in touch soon.
                  </p>
                </div>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="mt-6 rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-800">
                    {errorMessage}
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
            <div>
                <label htmlFor="firstName" className="block text-sm font-semibold leading-6 text-gray-900">
                  First name *
              </label>
              <div className="mt-2.5">
                <input
                  type="text"
                    name="firstName"
                    id="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900  ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-[#35d399] sm:text-sm sm:leading-6"
                />
              </div>
            </div>

            <div>
                <label htmlFor="lastName" className="block text-sm font-semibold leading-6 text-gray-900">
                  Last name *
              </label>
              <div className="mt-2.5">
                <input
                  type="text"
                    name="lastName"
                    id="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900  ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-[#35d399] sm:text-sm sm:leading-6"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="company" className="block text-sm font-semibold leading-6 text-gray-900">
                  Company *
              </label>
              <div className="mt-2.5">
                <input
                  type="text"
                  name="company"
                  id="company"
                    required
                    value={formData.company}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900  ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-[#35d399] sm:text-sm sm:leading-6"
                />
              </div>
            </div>

              <div>
              <label htmlFor="email" className="block text-sm font-semibold leading-6 text-gray-900">
                  Email *
              </label>
              <div className="mt-2.5">
                <input
                  type="email"
                  name="email"
                  id="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900  ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-[#35d399] sm:text-sm sm:leading-6"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-semibold leading-6 text-gray-900">
                  Phone
                </label>
                <div className="mt-2.5">
                  <input
                    type="tel"
                    name="phone"
                    id="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900  ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-[#35d399] sm:text-sm sm:leading-6"
                />
              </div>
            </div>

              <div className="sm:col-span-2">
                <label htmlFor="expertise" className="block text-sm font-semibold leading-6 text-gray-900">
                  Area of Interest *
                </label>
                <div className="mt-2.5">
                  <select
                    name="expertise"
                    id="expertise"
                    required
                    value={formData.expertise}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900  ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  >
                    <option value="">Select an area...</option>
                    {expertiseAreas.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

            <div className="sm:col-span-2">
              <label htmlFor="message" className="block text-sm font-semibold leading-6 text-gray-900">
                  Message *
              </label>
              <div className="mt-2.5">
                <textarea
                  name="message"
                  id="message"
                  rows={4}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900  ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-[#35d399] sm:text-sm sm:leading-6"
                />
                </div>
              </div>
            </div>

          <div className="mt-10">
            <button
              type="submit"
                disabled={status === 'loading'}
                className="rounded-full bg-[#35d399] px-6 py-3 text-sm font-semibold text-white  hover:bg-[#2cc184] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35d399] disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {status === 'loading' ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
          </div>
        </div>
      </section>
    </div>
  );
}
