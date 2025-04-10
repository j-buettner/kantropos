This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

The project is evolved into a monorepo with the following structure:

**./webapps/apps**  
Contains the end product applications. Currently, these are separate NextJS applications.

**./webapps/build-tools**  
Internal packages used for defining base configuration for the build-tools used. Used in any workspace that needs these build tools.

**./webapps/packages**  
Internal packages that contain re-usable components that can be used for building the end product applications.

## Getting Started

The root package.json has some NPM scripts that point to specific workspaces. For all available scripts, check the individual package.json file for each workspace.

```bash
# Run the University of Labour app in dev mode with
npm run dev:uol

# Run the Max Planck Institue app in dev mode with
npm run dev:mpi

# Or to build either of MPI/UOL app run the respective command
npm run build:uol
npm run build:mpi 
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

