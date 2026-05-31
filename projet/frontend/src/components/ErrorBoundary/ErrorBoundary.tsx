import type React from "react";
import { Component, type ErrorInfo } from "react";

// interface des pros du composant
interface EBProps {
	children: React.ReactNode;
	// si jamais on veut avoir un message d'erreur personnalisé on le place dans la prop fallback
	fallback?: React.ReactNode;
}

// interface du state du composant
interface EBState {
	hasError: boolean;
}

class ErrorBoundary extends Component<EBProps, EBState> {
	// on veut return Une erreur est survenue QUE si ce composant a catch une erreur

	// on créé un constructeur pour avoir un state qui stocke l'etat d'erreur (on a pas le hook useState car on est pas dans une fonction)

	constructor(props: EBProps) {
		// on oublie pas d'executer le constructeur parent avec super
		super(props);

		// on créé une entrée dans le state qui s'apelle hasError
		this.state = { hasError: false };
	}
	static getDerivedStateFromError() {
		return { hasError: true };
	}

	componentDidCatch(error: Error, info: ErrorInfo) {
		console.log(
			"une erreur a été attrapée par erroBoundary",
			error,
			info.componentStack,
		);
	}

	// la méthode render est celle qui return le JSX
	render() {
		if (this.state.hasError) {
			return <div>{this.props.fallback || <p>Un erreur est survenue</p>}</div>;
		}

		return this.props.children;
	}
}

export default ErrorBoundary;
