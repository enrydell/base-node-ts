MongoDB NodeJS Driver: https://mongodb.github.io/node-mongodb-native/3.5/api/

# TODOS

Ver sobre licenças.

Pôr um esquema para viewmodel.

Pôr os mailers. Talvez sejam controllers que setem as infos necessárias assim como o template HTML
que será usado.

Ver tipos de autenticação, tem uma lista no postman numa request, ta em Authorization.

Pôr um chat, conversa em tempo real.

Ver como ficarão os one-to-many, many-to-many e one-to-one. Rever um pouco o módulo do banco de dados, não tá
100% ainda. Pesquisar o que são os indexes do MongoDB.

Falta terminar a documentação do database e fazer a do controllers_loader.

Ver uma outra forma de gerar o token, não to seguro que a função que tenho vai gerar um único sempre.

Checar se, dentro dos then/catch, os resolve/reject funcionam como esperado.

Passar as validações do modelo pelo objeto antes de salvar, diminuindo os erros deixados para o banco e entregando mensagens de erro mais eficientes.
Ta começado já, só falta ver se precisa de mais algo.

Dar uma olhada como algumas infos são salvas na Request: https://api.rubyonrails.org/classes/ActionDispatch/Request.html