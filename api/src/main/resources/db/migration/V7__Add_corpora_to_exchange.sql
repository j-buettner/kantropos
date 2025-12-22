create table exchange_corpora (
    exchange_id bigint not null,
    corpora varchar(255)
);

alter table exchange_corpora
    add constraint FKheey2jkoi59aeokwd753pcj86
        foreign key (exchange_id)
            references exchange;

insert into exchange_corpora (exchange_id, corpora)
select
    esn.exchange_id,
    min(sn.corpus) as corpora
from exchange_source_nodes esn
    join source_node sn
        on sn.id=esn.source_nodes_id
group by esn.exchange_id;
