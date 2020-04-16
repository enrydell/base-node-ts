MongoDB NodeJS Driver: https://mongodb.github.io/node-mongodb-native/3.5/api/

# TODOS

Ver sobre licenças.

Pôr um esquema para viewmodel.

Pôr os mailers. Talvez sejam controllers que setem as infos necessárias assim como o template HTML
que será usado.

Ver tipos de autenticação, tem uma lista no postman numa request, ta em Authorization.

Pôr um chat, conversa em tempo real.

Ver como ficarão os one-to-many e many-to-many. One-to-one já tá funcionando. Não to conseguindo salvar um Endereço sem um Telefone, ou algo assim, aparentemente, ver pq.

Rever todas as chamadas de ObjectId(). Talvez eu não precise mais de algumas, já que uma parte dos relacionamentos estão sendo salvos como strings apenas.

Acredito que eu não precise setar os relacionamentos como _id ou _ids, acho que posso deixar como Id ou Ids,
já que não preciso separar o atributo em momento algum

Construir umas documentação para explicar como algumas coisas nesse framework funcionam