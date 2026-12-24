-- Búsqueda de historial con pgvector. Se guarda el vector, no el texto.
create extension if not exists vector;

create table embeddings (
  thread_id bigint primary key references threads (id) on delete cascade,
  embedder varchar(40) not null,
  vector vector(768) not null
);
create index on embeddings using hnsw (vector vector_cosine_ops);
alter table embeddings enable row level security;
