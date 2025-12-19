create table supercar
(
    id         integer not null
        constraint supercar_pk
            primary key autoincrement,
    brand      text not null,
    model      text not null,
    horsepower integer not null,
    year       integer not null,
    price      integer not null
);