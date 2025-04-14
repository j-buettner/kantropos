--
-- PostgreSQL database dump
--

-- Dumped from database version 14.13 (Ubuntu 14.13-0ubuntu0.22.04.1)
-- Dumped by pg_dump version 14.13 (Ubuntu 14.13-0ubuntu0.22.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: dialogue; Type: TABLE; Schema: public; Owner: kantropos-user
--

CREATE TABLE public.dialogue (
    created_date timestamp(6) without time zone,
    last_modified_date timestamp(6) without time zone,
    dialogue_id character varying(255) NOT NULL,
    user_id character varying(255),
    title character varying(255)
);


ALTER TABLE public.dialogue OWNER TO "kantropos-user";

--
-- Name: dialogue_exchanges; Type: TABLE; Schema: public; Owner: kantropos-user
--

CREATE TABLE public.dialogue_exchanges (
    exchanges_id bigint NOT NULL,
    dialogue_dialogue_id character varying(255) NOT NULL
);


ALTER TABLE public.dialogue_exchanges OWNER TO "kantropos-user";

--
-- Name: exchange; Type: TABLE; Schema: public; Owner: kantropos-user
--

CREATE TABLE public.exchange (
    created_date timestamp(6) without time zone,
    id bigint NOT NULL,
    answer text,
    question text
);


ALTER TABLE public.exchange OWNER TO "kantropos-user";

--
-- Name: exchange_id_seq; Type: SEQUENCE; Schema: public; Owner: kantropos-user
--

CREATE SEQUENCE public.exchange_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.exchange_id_seq OWNER TO "kantropos-user";

--
-- Name: exchange_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kantropos-user
--

ALTER SEQUENCE public.exchange_id_seq OWNED BY public.exchange.id;


--
-- Name: exchange_source_nodes; Type: TABLE; Schema: public; Owner: kantropos-user
--

CREATE TABLE public.exchange_source_nodes (
    exchange_id bigint NOT NULL,
    source_nodes_id bigint NOT NULL
);


ALTER TABLE public.exchange_source_nodes OWNER TO "kantropos-user";

--
-- Name: metadata; Type: TABLE; Schema: public; Owner: kantropos-user
--

CREATE TABLE public.metadata (
    id integer NOT NULL,
    key character varying(255) NOT NULL,
    paper_abstract text,
    publication_year integer,
    title text
);


ALTER TABLE public.metadata OWNER TO "kantropos-user";

--
-- Name: metadata_authors; Type: TABLE; Schema: public; Owner: kantropos-user
--

CREATE TABLE public.metadata_authors (
    metadata_id integer NOT NULL,
    author character varying(255),
    author_order integer NOT NULL
);


ALTER TABLE public.metadata_authors OWNER TO "kantropos-user";

--
-- Name: metadata_id_seq; Type: SEQUENCE; Schema: public; Owner: kantropos-user
--

CREATE SEQUENCE public.metadata_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.metadata_id_seq OWNER TO "kantropos-user";

--
-- Name: metadata_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kantropos-user
--

ALTER SEQUENCE public.metadata_id_seq OWNED BY public.metadata.id;


--
-- Name: source_node; Type: TABLE; Schema: public; Owner: kantropos-user
--

CREATE TABLE public.source_node (
    score double precision NOT NULL,
    id bigint NOT NULL,
    excerpt text,
    filename character varying(255)
);


ALTER TABLE public.source_node OWNER TO "kantropos-user";

--
-- Name: source_node_id_seq; Type: SEQUENCE; Schema: public; Owner: kantropos-user
--

CREATE SEQUENCE public.source_node_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.source_node_id_seq OWNER TO "kantropos-user";

--
-- Name: source_node_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kantropos-user
--

ALTER SEQUENCE public.source_node_id_seq OWNED BY public.source_node.id;


--
-- Name: exchange id; Type: DEFAULT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.exchange ALTER COLUMN id SET DEFAULT nextval('public.exchange_id_seq'::regclass);


--
-- Name: metadata id; Type: DEFAULT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.metadata ALTER COLUMN id SET DEFAULT nextval('public.metadata_id_seq'::regclass);


--
-- Name: source_node id; Type: DEFAULT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.source_node ALTER COLUMN id SET DEFAULT nextval('public.source_node_id_seq'::regclass);


--
-- Name: exchange_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kantropos-user
--

SELECT pg_catalog.setval('public.exchange_id_seq', 1, false);


--
-- Name: metadata_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kantropos-user
--

SELECT pg_catalog.setval('public.metadata_id_seq', 3522, true);


--
-- Name: source_node_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kantropos-user
--

SELECT pg_catalog.setval('public.source_node_id_seq', 1, false);


--
-- Name: dialogue_exchanges dialogue_exchanges_exchanges_id_key; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.dialogue_exchanges
    ADD CONSTRAINT dialogue_exchanges_exchanges_id_key UNIQUE (exchanges_id);


--
-- Name: dialogue dialogue_pkey; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.dialogue
    ADD CONSTRAINT dialogue_pkey PRIMARY KEY (dialogue_id);


--
-- Name: exchange exchange_pkey; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.exchange
    ADD CONSTRAINT exchange_pkey PRIMARY KEY (id);


--
-- Name: exchange_source_nodes exchange_source_nodes_source_nodes_id_key; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.exchange_source_nodes
    ADD CONSTRAINT exchange_source_nodes_source_nodes_id_key UNIQUE (source_nodes_id);


--
-- Name: metadata_authors metadata_authors_pkey; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.metadata_authors
    ADD CONSTRAINT metadata_authors_pkey PRIMARY KEY (metadata_id, author_order);


--
-- Name: metadata metadata_pkey; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.metadata
    ADD CONSTRAINT metadata_pkey PRIMARY KEY (id);


--
-- Name: metadata uk_64x5o3ya3vqpyfusfxlu82s45; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.metadata
    ADD CONSTRAINT uk_64x5o3ya3vqpyfusfxlu82s45 UNIQUE (key);


--
-- Name: source_node source_node_pkey; Type: CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.source_node
    ADD CONSTRAINT source_node_pkey PRIMARY KEY (id);


--
-- Name: exchange_source_nodes fk2glrjgsmdtrv37k6f2fi5b0kt; Type: FK CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.exchange_source_nodes
    ADD CONSTRAINT fk2glrjgsmdtrv37k6f2fi5b0kt FOREIGN KEY (exchange_id) REFERENCES public.exchange(id);


--
-- Name: dialogue_exchanges fkcrkybfiv0wqg29mtbuohvmvb5; Type: FK CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.dialogue_exchanges
    ADD CONSTRAINT fkcrkybfiv0wqg29mtbuohvmvb5 FOREIGN KEY (exchanges_id) REFERENCES public.exchange(id);


--
-- Name: exchange_source_nodes fkd2h267t257oxg671mkeliisnt; Type: FK CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.exchange_source_nodes
    ADD CONSTRAINT fkd2h267t257oxg671mkeliisnt FOREIGN KEY (source_nodes_id) REFERENCES public.source_node(id);


--
-- Name: dialogue_exchanges fkiv2qhocg4111bfahttx9ibllq; Type: FK CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.dialogue_exchanges
    ADD CONSTRAINT fkiv2qhocg4111bfahttx9ibllq FOREIGN KEY (dialogue_dialogue_id) REFERENCES public.dialogue(dialogue_id);


--
-- Name: metadata_authors fkrejnx4l0vp4d7yuaa2wt5gha5; Type: FK CONSTRAINT; Schema: public; Owner: kantropos-user
--

ALTER TABLE ONLY public.metadata_authors
    ADD CONSTRAINT fkrejnx4l0vp4d7yuaa2wt5gha5 FOREIGN KEY (metadata_id) REFERENCES public.metadata(id);


--
-- PostgreSQL database dump complete
--

