# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15 application using React 19, TypeScript, and Tailwind CSS 4. The project uses Turbopack for faster development builds and follows the App Router pattern with the `src/` directory structure.

## Key Commands

- **Development**: `npm run dev` - Starts development server with Turbopack at http://localhost:3000
- **Build**: `npm run build` - Creates production build with Turbopack
- **Production**: `npm run start` - Starts production server
- **Lint**: `npm run lint` - Runs ESLint with Next.js TypeScript configuration

## Architecture

- **Entry Point**: `src/app/page.tsx` - Main homepage component
- **Layout**: `src/app/layout.tsx` - Root layout with Geist fonts and metadata
- **Styling**: `src/app/globals.css` - Global styles with Tailwind CSS and CSS custom properties for theming
- **Assets**: `public/` - Static assets (SVG icons for Next.js, Vercel, etc.)
- **Path Aliases**: `@/*` maps to `./src/*` for imports

## Configuration

- **TypeScript**: Configured with Next.js plugin, strict mode, and bundler module resolution
- **ESLint**: Uses Next.js core-web-vitals and TypeScript configurations
- **Tailwind**: Version 4 with PostCSS plugin, configured with CSS custom properties for dark/light theme variables
- **Fonts**: Geist Sans and Geist Mono loaded via `next/font/google`

## Development Notes

- The project uses CSS custom properties for theming (`--background`, `--foreground`) with automatic dark mode support
- All source code is in the `src/` directory following Next.js App Router conventions
- Static assets are served from the `public/` directory
- The application includes responsive design with Tailwind CSS classes